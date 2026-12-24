-- Development catalogue mirrors the preview. Coverage remains unconfirmed.
insert into public.service_areas(code, name_en, name_ar) values
('AE-DU','Dubai','دبي'), ('AE-AZ','Abu Dhabi','أبوظبي'),
('AE-SH','Sharjah','الشارقة'), ('AE-AJ','Ajman','عجمان'),
('AE-RK','Ras Al Khaimah','رأس الخيمة'), ('AE-FU','Fujairah','الفجيرة'),
('AE-UQ','Umm Al Quwain','أم القيوين')
on conflict (code) do nothing;

insert into public.service_categories(slug,name_en,name_ar,sort_order,published) values
('ac-hvac','AC & HVAC','التكييف والتبريد',1,true),
('electrical','Electrical','الكهرباء',2,true),
('plumbing','Plumbing','السباكة',3,true),
('property-maintenance','General Property Maintenance','الصيانة العامة للعقارات',4,true),
('annual-maintenance','Annual Maintenance Contracts','عقود الصيانة السنوية',5,true)
on conflict (slug) do nothing;
