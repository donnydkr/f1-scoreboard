-- "Lars" en "lars" zijn dezelfde coureur. De oudste schrijfwijze blijft staan.
update lap_times
set driver_name = keeper.name
from (
  select distinct on (lower(name)) name
  from drivers
  order by lower(name), id
) as keeper
where lower(lap_times.driver_name) = lower(keeper.name)
  and lap_times.driver_name <> keeper.name;

delete from drivers
using drivers as older
where lower(drivers.name) = lower(older.name)
  and older.id < drivers.id;

create unique index if not exists drivers_name_lower_idx
  on drivers (lower(name));
