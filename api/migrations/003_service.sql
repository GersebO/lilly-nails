-- migrate:up

-- Servicios ofrecidos (ESPEC §4)
CREATE TABLE app.service (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(120) NOT NULL,
  description VARCHAR(600) NOT NULL DEFAULT '',
  features    JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(features) = 'array'),
  price_clp   INTEGER NOT NULL CHECK (price_clp >= 0),
  price_type  VARCHAR(10) NOT NULL DEFAULT 'from' CHECK (price_type IN ('from', 'fixed')),
  price_unit  VARCHAR(40) NULL,
  icon        VARCHAR(40) NOT NULL DEFAULT 'sparkles',
  featured    BOOLEAN NOT NULL DEFAULT false,
  active      BOOLEAN NOT NULL DEFAULT true,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NULL,
  deleted_at  TIMESTAMPTZ NULL
);

-- Nombre único sin distinguir mayúsculas
CREATE UNIQUE INDEX service_name_idx ON app.service (lower(name));

CREATE OR REPLACE FUNCTION app.service_build(t app.service)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', t.id, 'name', t.name, 'description', t.description, 'features', t.features,
    'priceClp', t.price_clp, 'priceType', t.price_type, 'priceUnit', t.price_unit,
    'icon', t.icon, 'featured', t.featured, 'active', t.active, 'sortOrder', t.sort_order,
    'createdAt', t.created_at, 'updatedAt', t.updated_at
  );
$function$;

-- Servicios visibles en el sitio
CREATE OR REPLACE FUNCTION app.service_get_public()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.service_build(t) ORDER BY t.sort_order, t.name), '[]'::jsonb)
  FROM app.service t
  WHERE t.deleted_at IS NULL AND t.active;
$function$;

CREATE OR REPLACE FUNCTION app.service_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.service_build(t) ORDER BY t.sort_order, t.name), '[]'::jsonb)
  FROM app.service t
  WHERE t.deleted_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION app.service_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
  SELECT app.service_build(t) INTO v_result
  FROM app.service t
  WHERE t.id = p_id AND t.deleted_at IS NULL;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Servicio no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('service id=%s', p_id);
  END IF;

  RETURN v_result;
END;
$function$;

-- p_id NULL = crear (reactiva uno eliminado con el mismo nombre; uno activo → AP409)
CREATE OR REPLACE FUNCTION app.service_upsert(
  p_id          uuid,
  p_name        varchar,
  p_description varchar,
  p_features    jsonb,
  p_price_clp   integer,
  p_price_type  varchar,
  p_price_unit  varchar,
  p_icon        varchar,
  p_featured    boolean,
  p_active      boolean,
  p_sort_order  integer
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
  v_id   uuid;
  v_name varchar := TRIM(p_name);
BEGIN
  IF p_id IS NULL THEN
    INSERT INTO app.service AS t (name, description, features, price_clp, price_type,
                                  price_unit, icon, featured, active, sort_order)
    VALUES (v_name, p_description, p_features, p_price_clp, p_price_type,
            p_price_unit, p_icon, p_featured, p_active, p_sort_order)
    ON CONFLICT ((lower(name))) DO UPDATE
      SET name = EXCLUDED.name, description = EXCLUDED.description, features = EXCLUDED.features,
          price_clp = EXCLUDED.price_clp, price_type = EXCLUDED.price_type,
          price_unit = EXCLUDED.price_unit, icon = EXCLUDED.icon, featured = EXCLUDED.featured,
          active = EXCLUDED.active, sort_order = EXCLUDED.sort_order,
          deleted_at = NULL, updated_at = now()
      WHERE t.deleted_at IS NOT NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Ya existe un servicio con ese nombre'
        USING ERRCODE = 'AP409', DETAIL = format('name=%s', v_name);
    END IF;
  ELSE
    UPDATE app.service
    SET name = v_name, description = p_description, features = p_features,
        price_clp = p_price_clp, price_type = p_price_type, price_unit = p_price_unit,
        icon = p_icon, featured = p_featured, active = p_active, sort_order = p_sort_order,
        updated_at = now()
    WHERE id = p_id AND deleted_at IS NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Servicio no encontrado'
        USING ERRCODE = 'AP404', DETAIL = format('service id=%s', p_id);
    END IF;
  END IF;

  RETURN app.service_get_by_id(v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.service_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.service SET deleted_at = now() WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Servicio no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('service id=%s', p_id);
  END IF;

  RETURN app.service_get_all();
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.service_delete_by_id, app.service_upsert, app.service_get_by_id,
  app.service_get_all, app.service_get_public, app.service_build;
DROP TABLE IF EXISTS app.service;
