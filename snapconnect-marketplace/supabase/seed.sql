insert into public.categories (name, slug) values
 ('Wedding Photography','wedding'),('Event Photography','event'),('Portrait Photography','portrait'),
 ('Fashion Photography','fashion'),('Product Photography','product'),('Corporate Photography','corporate'),
 ('Birthday Photography','birthday'),('Videography','videography'),('Engagement Photography','engagement'),
 ('Travel Photography','travel') on conflict do nothing;
insert into public.cities (name, slug) values
 ('Islamabad','islamabad'),('Rawalpindi','rawalpindi'),('Lahore','lahore'),('Karachi','karachi'),
 ('Peshawar','peshawar'),('Faisalabad','faisalabad'),('Multan','multan') on conflict do nothing;
insert into public.site_settings (key, value) values
 ('site','{"name":"ElysianLense","contact_email":"hello@example.com"}') on conflict do nothing;
-- Make yourself admin after signing up:
-- update public.users set role = 'admin' where email = 'you@example.com';
