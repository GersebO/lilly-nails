-- migrate:up

-- Configuración editable del negocio (clave → valor)
CREATE TABLE app.setting (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key        VARCHAR(60) NOT NULL,
  value      JSONB NOT NULL,
  is_public  BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NULL,
  deleted_at TIMESTAMPTZ NULL
);

-- La clave distingue mayúsculas (camelCase)
CREATE UNIQUE INDEX setting_key_idx ON app.setting (key);

CREATE OR REPLACE FUNCTION app.setting_build(t app.setting)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', t.id, 'key', t.key, 'value', t.value, 'isPublic', t.is_public,
    'createdAt', t.created_at, 'updatedAt', t.updated_at
  );
$function$;

-- Objeto { clave: valor } solo con las claves públicas. Retorna {} si no hay.
CREATE OR REPLACE FUNCTION app.setting_get_public()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_object_agg(t.key, t.value), '{}'::jsonb)
  FROM app.setting t
  WHERE t.deleted_at IS NULL AND t.is_public;
$function$;

CREATE OR REPLACE FUNCTION app.setting_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.setting_build(t) ORDER BY t.key), '[]'::jsonb)
  FROM app.setting t
  WHERE t.deleted_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION app.setting_upsert(
  p_id        uuid,
  p_key       varchar,
  p_value     jsonb,
  p_is_public boolean
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
  v_id     uuid;
  v_key    varchar := TRIM(p_key);
  v_result jsonb;
BEGIN
  IF p_id IS NULL THEN
    INSERT INTO app.setting AS t (key, value, is_public)
    VALUES (v_key, p_value, p_is_public)
    ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, is_public = EXCLUDED.is_public,
          deleted_at = NULL, updated_at = now()
      WHERE t.deleted_at IS NOT NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Ya existe una configuración con esa clave'
        USING ERRCODE = 'AP409', DETAIL = format('key=%s', v_key);
    END IF;
  ELSE
    UPDATE app.setting
    SET key = v_key, value = p_value, is_public = p_is_public, updated_at = now()
    WHERE id = p_id AND deleted_at IS NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Configuración no encontrada'
        USING ERRCODE = 'AP404', DETAIL = format('setting id=%s', p_id);
    END IF;
  END IF;

  SELECT app.setting_build(t) INTO v_result FROM app.setting t WHERE t.id = v_id;
  RETURN v_result;
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.setting_upsert, app.setting_get_all, app.setting_get_public, app.setting_build;
DROP TABLE IF EXISTS app.setting;
