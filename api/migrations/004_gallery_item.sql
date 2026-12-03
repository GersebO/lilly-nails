-- migrate:up

-- Galería de trabajos. Sin identificador natural: dos fotos pueden compartir título.
CREATE TABLE app.gallery_item (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        VARCHAR(120) NOT NULL,
  subtitle     VARCHAR(120) NOT NULL DEFAULT '',
  description  VARCHAR(400) NOT NULL DEFAULT '',
  image_path   VARCHAR(255) NULL,
  thumb_path   VARCHAR(255) NULL,
  emoji        VARCHAR(16) NOT NULL DEFAULT '💅',
  gradient_key VARCHAR(30) NOT NULL DEFAULT 'blush',
  published    BOOLEAN NOT NULL DEFAULT true,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NULL,
  deleted_at   TIMESTAMPTZ NULL
);

CREATE INDEX gallery_item_order_idx ON app.gallery_item (sort_order) WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION app.gallery_item_build(t app.gallery_item)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT jsonb_build_object(
    'id', t.id, 'title', t.title, 'subtitle', t.subtitle, 'description', t.description,
    'imagePath', t.image_path, 'thumbPath', t.thumb_path, 'emoji', t.emoji,
    'gradientKey', t.gradient_key, 'published', t.published, 'sortOrder', t.sort_order,
    'createdAt', t.created_at, 'updatedAt', t.updated_at
  );
$function$;

CREATE OR REPLACE FUNCTION app.gallery_item_get_public()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.gallery_item_build(t) ORDER BY t.sort_order, t.created_at), '[]'::jsonb)
  FROM app.gallery_item t
  WHERE t.deleted_at IS NULL AND t.published;
$function$;

CREATE OR REPLACE FUNCTION app.gallery_item_get_all()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
  SELECT COALESCE(jsonb_agg(app.gallery_item_build(t) ORDER BY t.sort_order, t.created_at), '[]'::jsonb)
  FROM app.gallery_item t
  WHERE t.deleted_at IS NULL;
$function$;

CREATE OR REPLACE FUNCTION app.gallery_item_get_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_result jsonb;
BEGIN
  SELECT app.gallery_item_build(t) INTO v_result
  FROM app.gallery_item t
  WHERE t.id = p_id AND t.deleted_at IS NULL;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('gallery_item id=%s', p_id);
  END IF;

  RETURN v_result;
END;
$function$;

CREATE OR REPLACE FUNCTION app.gallery_item_upsert(
  p_id           uuid,
  p_title        varchar,
  p_subtitle     varchar,
  p_description  varchar,
  p_image_path   varchar,
  p_thumb_path   varchar,
  p_emoji        varchar,
  p_gradient_key varchar,
  p_published    boolean,
  p_sort_order   integer
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
DECLARE v_id uuid;
BEGIN
  IF p_id IS NULL THEN
    INSERT INTO app.gallery_item (title, subtitle, description, image_path, thumb_path,
                                  emoji, gradient_key, published, sort_order)
    VALUES (TRIM(p_title), p_subtitle, p_description, p_image_path, p_thumb_path,
            p_emoji, p_gradient_key, p_published, p_sort_order)
    RETURNING id INTO v_id;
  ELSE
    UPDATE app.gallery_item
    SET title = TRIM(p_title), subtitle = p_subtitle, description = p_description,
        image_path = p_image_path, thumb_path = p_thumb_path, emoji = p_emoji,
        gradient_key = p_gradient_key, published = p_published, sort_order = p_sort_order,
        updated_at = now()
    WHERE id = p_id AND deleted_at IS NULL
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Trabajo no encontrado'
        USING ERRCODE = 'AP404', DETAIL = format('gallery_item id=%s', p_id);
    END IF;
  END IF;

  RETURN app.gallery_item_get_by_id(v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION app.gallery_item_delete_by_id(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = app, pg_temp
AS $function$
BEGIN
  UPDATE app.gallery_item SET deleted_at = now() WHERE id = p_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Trabajo no encontrado'
      USING ERRCODE = 'AP404', DETAIL = format('gallery_item id=%s', p_id);
  END IF;

  RETURN app.gallery_item_get_all();
END;
$function$;

-- migrate:down

DROP FUNCTION IF EXISTS
  app.gallery_item_delete_by_id, app.gallery_item_upsert, app.gallery_item_get_by_id,
  app.gallery_item_get_all, app.gallery_item_get_public, app.gallery_item_build;
DROP TABLE IF EXISTS app.gallery_item;
