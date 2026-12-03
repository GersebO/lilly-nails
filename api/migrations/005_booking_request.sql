-- migrate:up

-- Solicitudes de hora (ESPEC §5). service_name es copia: conserva el historial.
CREATE TABLE app.booking_request (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name    VARCHAR(60) NOT NULL CHECK (char_length(client_name) >= 2),
  service_id     UUID NOT NULL REFERENCES app.service(id),
  service_name   VARCHAR(120) NOT NULL,
  style_ref      VARCHAR(120) NULL,
  preferred_time VARCHAR(100) NULL,
  status         VARCHAR(20) NOT NULL DEFAULT 'nueva'
                   CHECK (status IN ('nueva', 'confirmada', 'realizada', 'cancelada')),
  confirmed_at   TIMESTAMPTZ NULL,
  internal_note  VARCHAR(1000) NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NULL,
  deleted_at     TIMESTAMPTZ NULL
);

CREATE INDEX booking_request_created_idx ON app.booking_request (created_at DESC) WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION app.booking_request_build(t app.booking_request)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', t.id, 'clientName', t.client_name, 'serviceId', t.service_id,
    'serviceName', t.service_name, 'styleRef', t.style_ref, 'preferredTime', t.preferred_time,
    'status', t.status, 'confirmedAt', t.confirmed_at, 'internalNote', t.internal_note,
    'createdAt', t.created_at, 'updatedAt', t.updated_at
  );
$function$;

-- De la más nueva a la más antigua
CREATE OR REPLACE FUNCTION app.booking_request_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.booking_request_build(t) ORDER BY t.created_at DESC), '[]'::jsonb)
  FROM app.booking_request t
  WHERE t.deleted_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION app.booking_request_get_by_fields(p_status varchar DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  IF p_status IS NULL THEN
    RAISE EXCEPTION 'Debe indicar al menos un filtro' USING ERRCODE = 'AP422';
  END IF;

  RETURN (
    SELECT COALESCE(jsonb_agg(app.booking_request_build(t) ORDER BY t.created_at DESC), '[]'::jsonb)
    FROM app.booking_request t
    WHERE t.deleted_at IS NULL AND t.status = p_status
  );
END;
$function$;

CREATE OR REPLACE FUNCTION app.booking_request_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
  SELECT app.booking_request_build(t) INTO v_result
  FROM app.booking_request t
  WHERE t.id = p_id AND t.deleted_at IS NULL;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Solicitud no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('booking_request id=%s', p_id);
  END IF;

  RETURN v_result;
END;
$function$;

-- Alta desde el sitio público. El servicio debe existir y estar activo (AP422).
CREATE OR REPLACE FUNCTION app.booking_request_create_public(
  p_client_name    varchar,
  p_service_id     uuid,
  p_style_ref      varchar,
  p_preferred_time varchar
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE
  v_id           uuid;
  v_service_name varchar;
BEGIN
  SELECT s.name INTO v_service_name
  FROM app.service s
  WHERE s.id = p_service_id AND s.active AND s.deleted_at IS NULL;

  IF v_service_name IS NULL THEN
    RAISE EXCEPTION 'El servicio seleccionado no está disponible'
      USING ERRCODE = 'AP422', DETAIL = format('service id=%s', p_service_id);
  END IF;

  INSERT INTO app.booking_request (client_name, service_id, service_name, style_ref, preferred_time)
  VALUES (TRIM(p_client_name), p_service_id, v_service_name,
          NULLIF(TRIM(p_style_ref), ''), NULLIF(TRIM(p_preferred_time), ''))
  RETURNING id INTO v_id;

  RETURN app.booking_request_get_by_id(v_id);
END;
$function$;

-- Gestión desde el panel: solo estado, hora confirmada y nota. No crea (AP422).
CREATE OR REPLACE FUNCTION app.booking_request_upsert(
  p_id            uuid,
  p_status        varchar,
  p_confirmed_at  timestamptz,
  p_internal_note varchar
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  IF p_id IS NULL THEN
    RAISE EXCEPTION 'Las solicitudes se crean desde el sitio público' USING ERRCODE = 'AP422';
  END IF;

  UPDATE app.booking_request
  SET status = p_status, confirmed_at = p_confirmed_at,
      internal_note = p_internal_note, updated_at = now()
  WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Solicitud no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('booking_request id=%s', p_id);
  END IF;

  RETURN app.booking_request_get_by_id(p_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.booking_request_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.booking_request SET deleted_at = now() WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Solicitud no encontrada'
      USING ERRCODE = 'AP404', DETAIL = format('booking_request id=%s', p_id);
  END IF;

  RETURN app.booking_request_get_all();
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.booking_request_delete_by_id, app.booking_request_upsert, app.booking_request_create_public,
  app.booking_request_get_by_id, app.booking_request_get_by_fields, app.booking_request_get_all,
  app.booking_request_build;
DROP TABLE IF EXISTS app.booking_request;
