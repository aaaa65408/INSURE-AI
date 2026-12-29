insert into public.insurance_categories(category_code,category_name,insurance_line,sort_order) values
('LIFE','人壽保險','life',10),('LIFE_TERM','定期壽險','life',11),('LIFE_WHOLE','終身壽險','life',12),
('HEALTH','健康保險','health',20),('HEALTH_MEDICAL','醫療保險','health',21),('HEALTH_CI','重大疾病／重大傷病保險','health',22),
('HEALTH_CANCER','癌症保險','health',23),('ANNUITY','年金保險','life',30),
('PROPERTY_FIRE','住宅／商業火災保險','non_life',40),('PROPERTY_AUTO','汽機車保險','non_life',41),
('PROPERTY_LIABILITY','責任保險','non_life',42),('PROPERTY_TRAVEL','旅行平安及不便保險','non_life',43),
('PROPERTY_MARINE','海上保險','non_life',44),('OTHER','其他保險商品','other',90)
on conflict(category_code) do update set category_name=excluded.category_name,insurance_line=excluded.insurance_line,sort_order=excluded.sort_order;
