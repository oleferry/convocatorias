-- 021 · Baja de los correos y cierre de public.users a escrituras del navegador
--
-- Se puede ejecutar más de una vez sin problema.

-- 1) Cuándo pidió dejar de recibir correos (null = los recibe). La escribe
--    /api/baja desde el enlace firmado que va al pie de cada correo.
alter table public.users add column if not exists correo_baja_at timestamptz;

-- 2) La política "users_own" deja a cada usuario escribir en SU fila, pero en
--    cualquier columna: desde la consola del navegador podía ponerse plan = 'pro'
--    (que se salta el tope de gasto de IA, lib/costs.ts) o cambiar su
--    telegram_id. La web solo LEE esta tabla; todo lo que escribe (alta por
--    trigger, bot, crons) va con service_role o security definer, que no pasan
--    por estos permisos.
revoke insert, update, delete, truncate on public.users from anon, authenticated;
