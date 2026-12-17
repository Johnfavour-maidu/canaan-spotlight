create table spotlight(id text primary key,info jsonb not null,created timestamptz default now(),revision integer default 0,views bigint default 0, clicks bigint default 0);
alter table spotlight enable row level security;
create table limits(token text primary key, hits int, until_at timestamptz);
alter table limits enable row level security;
grant all on spotlight,limits to service_role;
create function throttle(k text) returns int language plpgsql as $$
declare n int;
begin
delete from limits where until_at < now();
insert into limits values(k,1,now()+interval '15 minutes') on conflict(token) do update set hits=limits.hits+1 returning hits into n;
return n;
end $$;
create function count_hit(target text,wa boolean) returns void language sql as $$
update spotlight set views=views+(not wa)::int, clicks=clicks+wa::int where id=target;
$$;
revoke execute on function throttle(text), count_hit(text,boolean) from public, anon, authenticated;
grant execute on function throttle(text), count_hit(text,boolean) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('adverts','adverts',false,3000000,array['image/webp']);
insert into spotlight(id,info) values ('settings','{"categories":["Food and Drinks","Fashion","Beauty and Hair","Phones and Gadgets","Laundry","Printing and Stationery","Tutoring","Other Services"],"bank":"","team":[{"name":"Ada Nori","role":"Founder","photo":"/avatar0.svg","sample":true},{"name":"Tobi Ade","role":"Business partnerships","photo":"/avatar1.svg","sample":true},{"name":"Zina Kalu","role":"Community manager","photo":"/avatar2.svg","sample":true},{"name":"Emeka Obi","role":"Advert reviews","photo":"/avatar3.svg","sample":true}]}');
insert into spotlight(id,info) values ('sample7','{"name":"Frame Yard","category":"Other Services","photo":"/8.webp","description":"Portraits and graduation photography.","price":"From ₦8,000","location":"Ota","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":false,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample6','{"name":"Study Sprout","category":"Tutoring","photo":"/7.webp","description":"Small group maths tutorials and revision sessions.","price":"From ₦2,000","location":"Canaanland","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":false,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample5','{"name":"InkNest","category":"Printing and Stationery","photo":"/6.webp","description":"Colour printing, binding and stationery supplies.","price":"From ₦100","location":"Ota","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":false,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample4','{"name":"FreshFold","category":"Laundry","photo":"/5.webp","description":"Laundry pickup, washing and pressing.","price":"From ₦1,500","location":"Canaanland","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":false,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample3','{"name":"Pulse Gadgets","category":"Phones and Gadgets","photo":"/4.webp","description":"Headphones, charging cables and phone accessories.","price":"From ₦3,000","location":"Ota","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":true,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample2','{"name":"Glow & Coils","category":"Beauty and Hair","photo":"/3.webp","description":"Braiding, styling and natural hair care by appointment.","price":"From ₦4,000","location":"Canaanland","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":true,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample1','{"name":"Thread Avenue","category":"Fashion","photo":"/2.webp","description":"Casual shirts, campus outfits and accessories.","price":"From ₦5,000","location":"Ota","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":true,"status":"approved","paid":true}');
insert into spotlight(id,info) values ('sample0','{"name":"Bun & Bliss","category":"Food and Drinks","photo":"/1.webp","description":"Grilled burgers, crispy fries and cold drinks for lunch breaks.","price":"From ₦2,500","location":"Canaanland","hours":"Mon – Sat, 9am – 6pm","phone":"00000000000","sample":true,"featured":true,"status":"approved","paid":true}');
create function save_settings(payload jsonb) returns void language plpgsql as $$
declare oldcats jsonb;
begin
select info->'categories' into oldcats from spotlight where id='settings' for update;
update spotlight set info=jsonb_set(info,'{category}',payload->'categories'->(c.i::int-1)),revision=revision+1
from jsonb_array_elements_text(oldcats) with ordinality c(label,i)
where id<>'settings' and info->>'category'=c.label and c.label<>payload->'categories'->>(c.i::int-1);
update spotlight set info=payload where id='settings';
end $$;
revoke execute on function save_settings(jsonb) from public,anon,authenticated;
grant execute on function save_settings(jsonb) to service_role;
