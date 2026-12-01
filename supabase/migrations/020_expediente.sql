-- ================================================================
--  Expediente por cliente: presentadas, concedidas y denegadas
--
--  El expediente de cada cliente (organizations) es su lista de grants con
--  estado 'presentada', 'resuelta_positiva' o 'resuelta_negativa'. No hace
--  falta una tabla nueva: grants ya tiene estado, organismo e importe del
--  resultado. Lo que faltaba:
--
--   • organizations.nif — para traer sus concesiones de la BDNS
--     (/concesiones/busqueda?nifCif=…). Las concesiones son públicas; las
--     presentadas y las denegadas no, esas se apuntan a mano.
--   • grants.importe_solicitado — lo que se pidió, distinto de lo concedido
--     (resultado_importe) y del máximo de la convocatoria (importe_max).
--   • grants.bdns_concesion_id — el id de la concesión en la BDNS, para no
--     duplicarla al volver a sincronizar.
--   • source 'bdns_concesion' — para distinguir lo traído de la BDNS de lo
--     apuntado a mano.
-- ================================================================

alter table public.organizations add column if not exists nif text;

alter table public.grants add column if not exists importe_solicitado text;
alter table public.grants add column if not exists bdns_concesion_id text;

-- Una concesión de la BDNS, una sola vez por cliente.
create unique index if not exists grants_org_concesion_uidx
  on public.grants(org_id, bdns_concesion_id)
  where bdns_concesion_id is not null;

alter table public.grants drop constraint if exists grants_source_check;
alter table public.grants add constraint grants_source_check
  check (source in ('manual','ia_url','ia_texto','ia_search','bot','api','bdns','bdns_concesion'));
