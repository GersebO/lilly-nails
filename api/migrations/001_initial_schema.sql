-- migrate:up

-- Schema, usuarios y funciones de usuarios (db-guide §13)
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE app.users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) NOT NULL,              -- siempre LOWER(TRIM()) (lo aplican las funciones)
  password_hash VARCHAR(255) NOT NULL,              -- bcrypt, calculado por el backend
  role          VARCHAR(50) NOT NULL DEFAULT 'viewer'
                  CHECK (role IN ('admin', 'editor', 'viewer')),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NULL,                   -- NULL = nunca modificado
  deleted_at    TIMESTAMPTZ NULL                    -- NULL = activo (soft delete)
);

-- Email único solo entre usuarios NO eliminados:
-- el email de un usuario eliminado puede volver a registrarse.
CREATE UNIQUE INDEX users_email_active_idx ON app.users (email) WHERE deleted_at IS NULL;

-- Búsqueda de usuario por email (login). Única función que retorna passwordHash.
-- No encontrado → AP404 (el service lo convierte en 401 "Credenciales inválidas").
CREATE OR REPLACE FUNCTION app.user_get_by_email(p_email varchar)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id',           u.id,
        'email',        u.email,
        'passwordHash', u.password_hash,
        'role',         u.role,
        'isActive',     u.is_active,
        'createdAt',    u.created_at,
        'updatedAt',    u.updated_at
    )
    INTO v_result
    FROM app.users u
    WHERE u.email = LOWER(TRIM(p_email)) AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404';          -- sin DETAIL: no registrar emails en logs
    END IF;

    RETURN v_result;
END;
$function$;

-- Usuario ACTIVO por id (refresh / /auth/me / payload JWT).
-- No existe, eliminado o desactivado → AP404 (el service lo convierte en 401).
CREATE OR REPLACE FUNCTION app.user_get_active_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object('id', u.id, 'email', u.email, 'role', u.role)
    INTO v_result
    FROM app.users u
    WHERE u.id = p_id AND u.is_active AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado o inactivo'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    RETURN v_result;
END;
$function$;

-- ─── Gestión de usuarios (CRUD, solo admin) ───
-- Ninguna de estas funciones retorna passwordHash.

-- Lista de usuarios no eliminados (activos e inactivos). Retorna [] si no hay.
CREATE OR REPLACE FUNCTION app.user_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', u.id, 'email', u.email, 'role', u.role, 'isActive', u.is_active,
                'createdAt', u.created_at, 'updatedAt', u.updated_at
            )
            ORDER BY u.email
        ),
        '[]'::jsonb
    )
    FROM app.users u
    WHERE u.deleted_at IS NULL;
$function$;

-- Un usuario por id (incluye inactivos, para poder reactivarlos). No existe / eliminado → AP404.
CREATE OR REPLACE FUNCTION app.user_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id', u.id, 'email', u.email, 'role', u.role, 'isActive', u.is_active,
        'createdAt', u.created_at, 'updatedAt', u.updated_at
    )
    INTO v_result
    FROM app.users u
    WHERE u.id = p_id AND u.deleted_at IS NULL;

    IF v_result IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    RETURN v_result;
END;
$function$;

-- Auxiliar interna (no se expone al backend): impide dejar el sistema sin administradores.
-- Lanza AP409 si p_id es el último admin activo. Bloquea las filas de admins activos
-- (FOR UPDATE) para que dos operaciones concurrentes no puedan degradarse mutuamente.
CREATE OR REPLACE FUNCTION app.user_ensure_admin_remains(p_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    PERFORM 1 FROM app.users
    WHERE role = 'admin' AND is_active AND deleted_at IS NULL
    FOR UPDATE;

    IF EXISTS (SELECT 1 FROM app.users
               WHERE id = p_id AND role = 'admin' AND is_active AND deleted_at IS NULL)
       AND NOT EXISTS (SELECT 1 FROM app.users
                       WHERE id <> p_id AND role = 'admin' AND is_active AND deleted_at IS NULL)
    THEN
        RAISE EXCEPTION 'No se puede quitar el último administrador activo'
            USING ERRCODE = 'AP409',
                  DETAIL  = format('user id=%s', p_id);
    END IF;
END;
$function$;

-- Crear (p_id NULL) o actualizar un usuario.
--  - Crear: p_password_hash obligatorio (AP422); email activo duplicado → AP409.
--  - Actualizar: p_password_hash / p_is_active NULL = no cambiar; id inexistente → AP404;
--    email de otro usuario activo → AP409; quitar el rol admin o desactivar al último admin → AP409.
--  - Cambio de contraseña o desactivación → revoca todas las sesiones (refresh tokens).
CREATE OR REPLACE FUNCTION app.user_upsert(
    p_id            uuid,
    p_email         varchar,
    p_role          varchar,
    p_password_hash varchar DEFAULT NULL,
    p_is_active     boolean DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
    v_id    uuid;
    v_email varchar := LOWER(TRIM(p_email));
BEGIN
    IF p_id IS NULL THEN
        IF p_password_hash IS NULL THEN
            RAISE EXCEPTION 'La contraseña es requerida para crear un usuario'
                USING ERRCODE = 'AP422';
        END IF;

        INSERT INTO app.users (email, password_hash, role, is_active)
        VALUES (v_email, p_password_hash, p_role, COALESCE(p_is_active, true))
        ON CONFLICT (email) WHERE deleted_at IS NULL DO NOTHING
        RETURNING id INTO v_id;

        IF v_id IS NULL THEN
            RAISE EXCEPTION 'Ya existe un usuario con ese email'
                USING ERRCODE = 'AP409';
        END IF;
    ELSE
        IF p_role <> 'admin' OR p_is_active IS FALSE THEN
            PERFORM app.user_ensure_admin_remains(p_id);
        END IF;

        BEGIN
            UPDATE app.users
            SET email         = v_email,
                role          = p_role,
                password_hash = COALESCE(p_password_hash, password_hash),
                is_active     = COALESCE(p_is_active, is_active),
                updated_at    = NOW()
            WHERE id = p_id AND deleted_at IS NULL
            RETURNING id INTO v_id;
        EXCEPTION WHEN unique_violation THEN
            RAISE EXCEPTION 'Ya existe un usuario con ese email'
                USING ERRCODE = 'AP409';
        END;

        IF v_id IS NULL THEN
            RAISE EXCEPTION 'Usuario no encontrado'
                USING ERRCODE = 'AP404',
                      DETAIL  = format('user id=%s', p_id);
        END IF;

        IF p_password_hash IS NOT NULL OR p_is_active IS FALSE THEN
            PERFORM app.user_refresh_tokens_revoke_all(v_id);
        END IF;
    END IF;

    RETURN app.user_get_by_id(v_id);
END;
$function$;

-- Soft delete de un usuario. Revoca sus sesiones y retorna la lista actualizada.
-- No existe → AP404; último admin activo → AP409.
CREATE OR REPLACE FUNCTION app.user_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
    PERFORM app.user_ensure_admin_remains(p_id);

    UPDATE app.users
    SET deleted_at = NOW()
    WHERE id = p_id AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Usuario no encontrado'
            USING ERRCODE = 'AP404',
                  DETAIL  = format('user id=%s', p_id);
    END IF;

    PERFORM app.user_refresh_tokens_revoke_all(p_id);

    RETURN app.user_get_all();
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.user_delete_by_id, app.user_upsert, app.user_ensure_admin_remains, app.user_get_by_id,
  app.user_get_all, app.user_get_active_by_id, app.user_get_by_email;
DROP TABLE IF EXISTS app.users;
DROP SCHEMA IF EXISTS app;
