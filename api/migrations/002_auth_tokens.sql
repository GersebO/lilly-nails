-- migrate:up

-- Refresh tokens, blacklist y sus funciones (db-guide §13). Limpieza: app.auth_tokens_cleanup()
-- Refresh tokens: se guarda solo el hash SHA-256 (hex) del token, nunca el token
CREATE TABLE app.refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  token_hash  CHAR(64) NOT NULL,                    -- SHA-256 en hexadecimal
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ NULL,                     -- NULL = vigente
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX refresh_tokens_hash_idx ON app.refresh_tokens (token_hash);

-- Tokens no revocados por usuario (revoke_all). El predicado no puede usar NOW():
-- PostgreSQL exige que la condición de un índice parcial sea IMMUTABLE.
CREATE INDEX idx_refresh_tokens_user_active ON app.refresh_tokens (user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_refresh_tokens_expires ON app.refresh_tokens (expires_at);   -- limpieza periódica

-- Access tokens revocados antes de expirar (logout)
CREATE TABLE app.token_blacklist (
  jti         VARCHAR(36) PRIMARY KEY,
  user_id     UUID NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_token_blacklist_expires ON app.token_blacklist (expires_at);

-- Insertar un nuevo refresh token (login / refresh). Retorna { "id": ... }.
-- Si el usuario no existe → 23503 (FK) nativo.
CREATE OR REPLACE FUNCTION app.user_refresh_token_insert(
    p_user_id    uuid,
    p_token_hash varchar,
    p_expires_at timestamptz
)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    INSERT INTO app.refresh_tokens (user_id, token_hash, expires_at)
    VALUES (p_user_id, p_token_hash, p_expires_at)
    RETURNING jsonb_build_object('id', id);
$function$;

-- Buscar un refresh token por su hash SHA-256 (refresh), incluso si está revocado:
-- un token revocado que se vuelve a usar indica posible robo (el service revoca todos).
-- No existe (nunca emitido o ya purgado) → AP404.
CREATE OR REPLACE FUNCTION app.user_refresh_token_get_by_hash(p_token_hash varchar)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id',        t.id,
        'userId',    t.user_id,
        'expiresAt', t.expires_at,
        'revokedAt', t.revoked_at
    )
    INTO v_result
    FROM app.refresh_tokens t
    WHERE t.token_hash = p_token_hash;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Refresh token no encontrado'
            USING ERRCODE = 'AP404';          -- sin DETAIL: no registrar hashes en logs
    END IF;

    RETURN v_result;
END;
$function$;

-- Revocar un refresh token específico (rotación). Retorna { "id": ... }.
-- Si ya estaba revocado (p.ej. dos refresh simultáneos con el mismo token) → AP409.
CREATE OR REPLACE FUNCTION app.user_refresh_token_revoke(p_token_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    UPDATE app.refresh_tokens
    SET revoked_at = NOW()
    WHERE id = p_token_id AND revoked_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refresh token ya utilizado'
            USING ERRCODE = 'AP409',
                  DETAIL  = format('refresh token id=%s', p_token_id);
    END IF;

    RETURN jsonb_build_object('id', p_token_id);
END;
$function$;

-- Revocar todos los refresh tokens de un usuario (logout, robo detectado, cambio de
-- contraseña, desactivación o eliminación). Retorna { "revokedCount": n } (0 no es un error).
CREATE OR REPLACE FUNCTION app.user_refresh_tokens_revoke_all(p_user_id uuid)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    WITH revoked AS (
        UPDATE app.refresh_tokens
        SET revoked_at = NOW()
        WHERE user_id = p_user_id AND revoked_at IS NULL
        RETURNING 1
    )
    SELECT jsonb_build_object('revokedCount', COUNT(*)) FROM revoked;
$function$;

-- Agregar un access token a la blacklist (logout). Idempotente. Retorna { "jti": ... }.
CREATE OR REPLACE FUNCTION app.token_blacklist_insert(
    p_jti        varchar,
    p_user_id    uuid,
    p_expires_at timestamptz
)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    INSERT INTO app.token_blacklist (jti, user_id, expires_at)
    VALUES (p_jti, p_user_id, p_expires_at)
    ON CONFLICT (jti) DO NOTHING;

    SELECT jsonb_build_object('jti', p_jti);
$function$;

-- ¿Está revocado este access token? (middleware authenticate, en cada request autenticado)
-- Retorna { "blacklisted": true | false }. Consulta por PK: O(log n).
CREATE OR REPLACE FUNCTION app.token_blacklist_exists(p_jti varchar)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    SELECT jsonb_build_object(
        'blacklisted',
        EXISTS (SELECT 1 FROM app.token_blacklist WHERE jti = p_jti)
    );
$function$;
-- Limpieza periódica (pg_cron / job diario): elimina tokens expirados.
-- Excepción documentada al soft delete: los tokens no son entidades de negocio.
-- Retorna { "blacklist": n, "refreshTokens": n } con las filas eliminadas.
CREATE OR REPLACE FUNCTION app.auth_tokens_cleanup()
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    WITH bl AS (
        DELETE FROM app.token_blacklist WHERE expires_at < NOW() RETURNING 1
    ), rt AS (
        DELETE FROM app.refresh_tokens WHERE expires_at < NOW() RETURNING 1
    )
    SELECT jsonb_build_object(
        'blacklist',     (SELECT COUNT(*) FROM bl),
        'refreshTokens', (SELECT COUNT(*) FROM rt)
    );
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.auth_tokens_cleanup, app.token_blacklist_exists, app.token_blacklist_insert,
  app.user_refresh_tokens_revoke_all, app.user_refresh_token_revoke,
  app.user_refresh_token_get_by_hash, app.user_refresh_token_insert;
DROP TABLE IF EXISTS app.token_blacklist;
DROP TABLE IF EXISTS app.refresh_tokens;
