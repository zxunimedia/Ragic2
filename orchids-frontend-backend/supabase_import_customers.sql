-- ========================================
-- 客戶資料匯入腳本 (Supabase/PostgreSQL)
-- 生成時間：2026-02-11 06:10:54
-- 資料筆數：1271
-- ========================================

-- 先取得客戶類別 ID 的對照表
DO $$
DECLARE
  category_general UUID;
  category_retail UUID;
  category_community UUID;
  category_buyout UUID;
  category_personal UUID;
  category_consignment UUID;
  category_other UUID;
BEGIN

  -- 取得各類別的 UUID
  SELECT id INTO category_general FROM customer_categories WHERE category_name = '一般客戶';
  SELECT id INTO category_retail FROM customer_categories WHERE category_name = '03零售';
  SELECT id INTO category_community FROM customer_categories WHERE category_name = '社區型';
  SELECT id INTO category_buyout FROM customer_categories WHERE category_name = '01買斷';
  SELECT id INTO category_personal FROM customer_categories WHERE category_name = '個人';
  SELECT id INTO category_consignment FROM customer_categories WHERE category_name = '02寄賣';
  SELECT id INTO category_other FROM customer_categories WHERE category_name = '其他';

  -- 插入客戶資料
  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000000001', '李佳縈', NULL, '0987182223', NULL,
    '臺北市信義區忠孝東路五段743巷31弄23號11樓', NULL, '臺北市信義區忠孝東路五段743巷31弄23號11樓', '臺北市信義區忠孝東路五段743巷31弄23號11樓',
    NULL, 'B2B', '李佳縈', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000000001111111', '蔡銘佳', NULL, NULL, NULL,
    NULL, '811.0', '高雄市楠梓區大學26街427號7F-1', '電子發票: 會員載具',
    NULL, 'B2B', '蔡銘佳', '31', NULL, '0966738671',
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000000011111121111', '吳師傅工作室', NULL, NULL, NULL,
    NULL, NULL, '新北市三重區忠孝路三段50巷56號', NULL,
    NULL, 'B2B', '吳師傅工作室', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000000111111211121', '宇平', NULL, NULL, NULL,
    NULL, NULL, '台中市文心路四段67號12樓之1', NULL,
    NULL, 'B2B', '宇平', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000000111112111221', '張淑敏', NULL, '0928286763', NULL,
    NULL, NULL, '臺北市基隆路二段151-1號4樓', NULL,
    NULL, 'B2B', '張淑敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000001', '張曉彤', NULL, '0917186760', NULL,
    '南投縣埔里鎮西安路一段523巷21號', NULL, '546南投縣仁愛鄉大同村忠孝巷3號', '546南投縣仁愛鄉大同村忠孝巷3號',
    NULL, 'B2B', '張曉彤', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000000110', NULL, NULL, '0912353672', NULL,
    NULL, NULL, '南投縣埔里鎮虎耳二街60號', '南投縣埔里鎮虎耳二街60號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000001101', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000000121', '曹乃真', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '曹乃真', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000016', '卞中珮', NULL, '0928-690686', NULL,
    NULL, NULL, '臺北市文山區指南路二段64號政治大學國際大樓6樓創新國際學院', '臺北市文山區指南路二段64號政治大學國際大樓6樓創新國際學院',
    NULL, 'B2B', '卞中珮', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000017', NULL, NULL, '0974-056738', NULL,
    NULL, NULL, '新北市泰山區泰林路三段22號', '新北市泰山區泰林路三段22號',
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000018', NULL, NULL, '0932-344920', NULL,
    NULL, NULL, '新北市三重區後竹圍街205巷13號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000019', '東雅小廚股份有限公司', NULL, '02-27736799', NULL,
    '南投縣埔里鎮西安路一段523巷21號', NULL, '台北市大安區濟南路三段7之1號', '台北市大安區濟南路三段7之1號',
    '82977034', 'B2B', '東雅小廚股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000002', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000003', '台灣味社會事業股份有限公司', NULL, '02-8665-5885', NULL,
    '新店民權路42巷59弄1號5樓', NULL, '汐止區福德一路392巷22弄3號', '新店民權路42巷59弄1號5樓',
    '53412234', 'B2B', '台灣味社會事業股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000003111211122211', '徐碧美', NULL, NULL, NULL,
    NULL, NULL, '桃園市龍潭區梅龍一街50巷25號', NULL,
    NULL, 'B2B', '徐碧美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000004', '吳清梅', NULL, '0926-926114', NULL,
    NULL, NULL, '臺中市大甲區幸福里7鄰東明路85號', NULL,
    NULL, 'B2B', '吳清梅', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000005', '卓郁文', NULL, '0953-260313', NULL,
    NULL, '310.0', '新竹縣竹東鎮二重里學府東路289巷23弄1號', NULL,
    NULL, 'B2B', '卓郁文', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000055', NULL, NULL, NULL, NULL,
    NULL, NULL, '台東市更生北路633巷39號', '台東市更生北路633巷39號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000006', '朱文玲', NULL, '0975-603957', NULL,
    NULL, NULL, '新竹市東區明湖路1200巷132弄31號', '新竹市東區明湖路1200巷132弄31號',
    NULL, 'B2B', '朱文玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000007', '莊焄沂', NULL, '0988-278585', NULL,
    NULL, NULL, '臺中市南區西川一路139號6樓之2', '臺中市南區西川一路139號6樓之2',
    NULL, 'B2B', '莊焄沂', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000008', NULL, NULL, '03-4756313', NULL,
    NULL, NULL, '桃園市楊梅區幼獅路３段366巷53號B棟', '桃園市楊梅區幼獅路３段366巷53號B棟',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000009', '張維中', NULL, NULL, NULL,
    NULL, NULL, '臺北市松山區光復北路230巷8號3樓', '臺北市松山區光復北路230巷8號3樓',
    NULL, 'B2B', '張維中', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000001', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000010', '蕭景元', NULL, '0980-659981', NULL,
    NULL, NULL, '臺中市北屯區中清路２段1166巷32號11樓之7', '臺中市北屯區中清路２段1166巷32號11樓之7',
    NULL, 'B2B', '蕭景元', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000011', '李映萱', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '李映萱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000011011111', '陳宗妮', NULL, '0928000886', NULL,
    NULL, NULL, '台中市南區仁和路4號', NULL,
    NULL, 'B2B', '陳宗妮', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000001111', '李佑涵', NULL, '0958761049', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '李佑涵', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000112', '蔡碧珠', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '蔡碧珠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000113', '劉千慈', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '劉千慈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000012', NULL, NULL, '0930-500-916', NULL,
    NULL, NULL, '臺中市西屯區漢口路２段27巷三號五樓5B室', '臺中市西屯區漢口路２段27巷三號五樓5B室',
    NULL, 'B2B', NULL, '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000013', NULL, NULL, '0963-703-149', NULL,
    NULL, NULL, '臺南市安南區安吉路一段457巷13號', '臺南市安南區安吉路一段457巷13號',
    NULL, 'B2B', NULL, '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000014', '葉曉菱', NULL, '0920-133908', NULL,
    NULL, NULL, '臺北市士林區天母東路24號5樓', NULL,
    NULL, 'B2B', '葉曉菱', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000015', '陳宇嶸陳宇嶸', NULL, '0937-134605', NULL,
    NULL, NULL, '臺北市北投區中央北路二段70號', '臺北市北投區中央北路二段70號',
    NULL, 'B2B', '陳宇嶸陳宇嶸', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000016', '曾惠美', NULL, '0937-280520', NULL,
    NULL, NULL, '新竹市北區境福街141巷10號', NULL,
    NULL, 'B2B', '曾惠美', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000017', '陳若琳', NULL, '0978792414', NULL,
    '台東縣長濱鄉長濱村322號', NULL, '台東縣長濱鄉長濱村322號', '台東縣長濱鄉長濱村322號',
    NULL, 'B2B', '陳若琳', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000018', NULL, NULL, '0928722736', NULL,
    '新北市林口區文化三路二段289號12樓', NULL, '新北市林口區文化三路二段289號12樓', '新北市林口區文化三路二段289號12樓',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000019', '李銘達', NULL, '0938963850', NULL,
    NULL, NULL, '新北市蘆洲區長榮路199號7樓', '新北市蘆洲區長榮路199號7樓',
    NULL, 'B2B', '李銘達', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000020', '陳玉瓊', NULL, '0921579168', NULL,
    '臺北市內湖區康寧路3段189巷12弄5號5樓', NULL, '臺北市內湖區康寧路3段189巷12弄5號5樓', '臺北市內湖區康寧路3段189巷12弄5號5樓',
    NULL, 'B2B', '陳玉瓊', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000021', NULL, NULL, '0975252300', NULL,
    NULL, NULL, '臺北市承德路七段168巷7號2樓', '臺北市承德路七段168巷7號2樓',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000022', '游珮筠', NULL, '0952506122', NULL,
    '新北市汐止區水源路二段125巷16弄13號', NULL, '新北市汐止區水源路二段125巷16弄13號', '新北市汐止區水源路二段125巷16弄13號',
    NULL, 'B2B', '游珮筠', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000023', NULL, NULL, '0935922455', NULL,
    '臺中市大里區大里路148巷8號', NULL, '臺中市大里區大里路148巷8號', '臺中市大里區大里路148巷8號',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000024', '陳巧玲', NULL, '0916-323291', NULL,
    '新北市中和區中山路三段37巷34號19樓', NULL, '新北市中和區中山路三段37巷34號19樓', '新北市中和區中山路三段37巷34號19樓',
    NULL, 'B2B', '陳巧玲', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000025', NULL, NULL, '0938959920', NULL,
    '臺北市大安區東豐街26號3F', NULL, '臺北市大安區東豐街26號3F', '臺北市大安區東豐街26號3F',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000026', '洪明英', NULL, '0955780859', NULL,
    '臺北市中山區南京東路3段217號9樓', NULL, '臺北市中山區南京東路3段217號9樓', '臺北市中山區南京東路3段217號9樓',
    NULL, 'B2B', '洪明英', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000004', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00000415', '范發岳', NULL, '0917218675', NULL,
    '桃園市龍潭區梅龍一街50巷25號', NULL, '桃園市龍潭區梅龍一街50巷25號', '桃園市龍潭區梅龍一街50巷25號',
    NULL, 'B2B', '范發岳', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000051', NULL, NULL, '222213195', NULL,
    NULL, NULL, '235新北市中和區民安街61號5樓', NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000052', '悅琦', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '悅琦', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000053', '讀冊', NULL, '(02)8686-4690', NULL,
    '南投縣南投市工業路9號', NULL, '南投縣南投市工業路9號', '南投縣南投市工業路9號',
    NULL, 'B2B', '讀冊', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000054', NULL, NULL, '0936897108', NULL,
    '新竹市香山區中華路6段647巷136弄333號', NULL, '新竹市香山區中華路6段647巷136弄333號', '新竹市香山區中華路6段647巷136弄333號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0000055', NULL, NULL, NULL, NULL,
    '臺中市西區華美街480巷18號4-6', NULL, '臺中市西區華美街480巷18號4-6', '/TNYAS95',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000010', '王品文', NULL, '0937-930810', NULL,
    NULL, NULL, '105臺北市松山區健康路162-5號2樓', '105臺北市松山區健康路162-5號2樓',
    NULL, 'B2B', '王品文', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000011', NULL, NULL, NULL, NULL,
    NULL, NULL, '：台北市大安區永康街8號，永康公園內', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000012', '蘇煌期', NULL, '975180828', NULL,
    NULL, '231.0', '新北市新店區達觀路8巷3號8樓之3', NULL,
    NULL, 'B2B', '蘇煌期', '31', '物流', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00001221', NULL, NULL, '928607513', NULL,
    NULL, NULL, '106臺北市大安區安和路一段21巷10號2樓', NULL,
    NULL, 'B2B', NULL, '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000013', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000014', '許秀孟', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '許秀孟', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000015', NULL, NULL, NULL, NULL,
    '台北市文山區景美街13號5樓', NULL, '台北市文山區景美街13號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000016', NULL, NULL, '0933-708865', NULL,
    '新竹市關新路19巷26號10樓', NULL, '新竹市關新路19巷26號10樓', '新竹市關新路19巷26號10樓',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000017', '大甲直売所', NULL, '04-2680-0546', NULL,
    '台中市大甲區民權路70號', NULL, '台中市大甲區民權路70號', '台中市大甲區民權路70號',
    NULL, 'B2B', '大甲直売所', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000018', '蔡澍林', NULL, '0936405868', NULL,
    '臺南市新化區知義里口埤11-3', NULL, '臺南市新化區知義里口埤11-3', '臺南市新化區知義里口埤11-3',
    NULL, 'B2B', '蔡澍林', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000019', NULL, NULL, '0926219316', NULL,
    '台中市大里區舊街路24號', NULL, '台中市大里區舊街路24號', '台中市大里區舊街路24號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00002', '呂碧雲(楞太太)', NULL, '02-29482900', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '呂碧雲(楞太太)', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000020', '謝錫福', NULL, '0937-458-656', NULL,
    '花蓮縣壽豐鄉豐山村豐裕街60號', NULL, '花蓮縣壽豐鄉豐山村豐裕街60號', '花蓮縣壽豐鄉豐山村豐裕街60號',
    NULL, 'B2B', '謝錫福', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000021', NULL, NULL, '0910-644580', NULL,
    '新竹市東區龍山東路296號7樓-1', NULL, '新竹市東區龍山東路296號7樓-1', '新竹市東區龍山東路296號7樓-1',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00003', '郭綺雰', NULL, '0968-078-529', NULL,
    NULL, NULL, '台北市中山區通北街103號3樓', NULL,
    NULL, 'B2B', '郭綺雰', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00004', '白美蜀', NULL, NULL, NULL,
    '宜蘭縣頭城鎮開蘭路369號4樓', NULL, '宜蘭縣頭城鎮開蘭路369號4樓', NULL,
    NULL, 'B2B', '白美蜀', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000047', NULL, NULL, NULL, NULL,
    NULL, NULL, '新莊裕民街85巷22弄8-1號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000048', '謝佳蓁', NULL, '902223002', NULL,
    '連城路489號', '235.0', '連城路489號', '連城路489號',
    NULL, 'B2B', '謝佳蓁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000049', '陳頊偵', NULL, '0937705179', NULL,
    '南投縣埔里鎮西安路一段523巷21號', NULL, '南投縣埔里鎮西安路一段523巷21號', '南投縣埔里鎮西安路一段523巷21號',
    NULL, 'B2B', '陳頊偵', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00005', '林宜君', NULL, '916121287', NULL,
    '台北市萬華區環河南路二段224號一樓', NULL, '台北市萬華區環河南路二段224號一樓', '台北市萬華區環河南路二段224號一樓',
    NULL, 'B2B', '林宜君', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00006', '金媽媽', NULL, NULL, NULL,
    NULL, NULL, '台北市延平北路六段116巷39弄22號', NULL,
    NULL, 'B2B', '金媽媽', '1', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00007', '宋金山', NULL, '06-3660072', NULL,
    NULL, NULL, '台南市仁德區二行里行大街172巷70弄22號', NULL,
    NULL, 'B2B', '宋金山', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00008', '吳美玉', NULL, '912277765', NULL,
    NULL, NULL, '台南市白河區關嶺里47-1號', NULL,
    NULL, 'B2B', '吳美玉', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00009', '蘇彙伶', NULL, '923288663', NULL,
    NULL, NULL, '南投縣埔里鎮蜈蚣里蜈蚣路36號', NULL,
    NULL, 'B2B', '蘇彙伶', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00010', '陳柳足', NULL, '06-5730107', NULL,
    NULL, NULL, '71342台南市左鎮區岡林里31號', NULL,
    NULL, 'B2B', '陳柳足', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000100', '邵恪玄', NULL, '912708759', NULL,
    '新北市中和區景平路722-5號11樓', '235.0', '新北市中和區景平路722-5號11樓', '新北市中和區景平路722-5號11樓',
    NULL, 'B2B', '邵恪玄', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000101', NULL, NULL, '0922783389', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00011', '潘明燈', NULL, '912960618', NULL,
    NULL, NULL, '台中市沙鹿區中山路135之8號', NULL,
    NULL, 'B2B', '潘明燈', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00011221', NULL, NULL, '919918348', NULL,
    NULL, NULL, '220新北市板橋區民生路二段231號6樓', NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00012', '劉秋雲', NULL, '037 721753', NULL,
    NULL, NULL, '苗栗縣後龍鎮新民里東社8鄰78號', NULL,
    NULL, 'B2B', '劉秋雲', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00013', '邱美雅', NULL, '08-7882308', NULL,
    NULL, NULL, '920屏東縣潮州鎮光春里光復路155號', NULL,
    NULL, 'B2B', '邱美雅', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00014', '林怡君', NULL, '03-863-5792', NULL,
    '974花蓮縣壽豐鄉志學村大學路二段1-43號原住民大樓B209室族文系', NULL, '新北市251淡水區北新路二段151號4樓之一 （松下品泉）', '974花蓮縣壽豐鄉志學村大學路二段1-43號原住民大樓B209室族文系',
    NULL, 'B2B', '林怡君', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000140', '錸工場股份有限公司', NULL, '03-6561706', NULL,
    '新竹縣竹北市中山路220號', '302.0', '新竹縣竹北市中山路220號', NULL,
    '55950320', 'B2B', '錸工場股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00015', '零壹科技', NULL, '(02)2656-5788', NULL,
    '臺北市內湖路一段360巷8號10樓', NULL, '臺北市內湖路一段360巷8號10樓', '臺北市內湖路一段360巷8號10樓',
    NULL, 'B2B', '零壹科技', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00016', '林銘遠', NULL, '02-2679-3311', NULL,
    NULL, NULL, '新北市鶯歌區國慶街50號', NULL,
    NULL, 'B2B', '林銘遠', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00017', '㚸玏㺪·路菲力菲', NULL, '08-7981544', NULL,
    NULL, NULL, '屏東縣來義鄉文樂村新樂1-2號', NULL,
    NULL, 'B2B', '㚸玏㺪·路菲力菲', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00018', '鐘佳芳', NULL, '02-27963119', NULL,
    '台北市內湖路三段60巷8弄12號1樓', NULL, '台北市內湖路三段60巷8弄12號1樓', '台北市內湖路三段60巷8弄12號1樓',
    NULL, 'B2B', '鐘佳芳', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00019', '金慧如', NULL, '921436012', NULL,
    NULL, NULL, '臺北市士林區社中街273號5樓', NULL,
    NULL, 'B2B', '金慧如', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00020', '陳玉華', NULL, NULL, NULL,
    NULL, NULL, '台北市中山區中山北路二段115巷20號8樓之1', NULL,
    NULL, 'B2B', '陳玉華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00021', NULL, NULL, '02-29362723', NULL,
    NULL, NULL, '台北市文山區萬壽路16巷2號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00022', '周光宇', NULL, NULL, NULL,
    NULL, NULL, '南投市中興路326巷1號', NULL,
    NULL, 'B2B', '周光宇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00023', NULL, NULL, NULL, NULL,
    NULL, NULL, '新北市淡水區北新路二段151號4樓之1(松下品泉)', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00024', '陳保佑', NULL, NULL, NULL,
    NULL, NULL, '基隆市七堵區實踐路66號', NULL,
    NULL, 'B2B', '陳保佑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00025', '吳淑惠', NULL, '424700818', NULL,
    NULL, NULL, '408台中市南屯區楓樹里楓樹一街六號五樓之三', NULL,
    NULL, 'B2B', '吳淑惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000254', '趙雅茹', NULL, NULL, NULL,
    NULL, NULL, '高雄市大寮區民貴街60巷9號', NULL,
    NULL, 'B2B', '趙雅茹', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00026', NULL, NULL, NULL, NULL,
    NULL, NULL, '806高雄市前鎮區中山二路91號13樓之9', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00027', '鄭惠文', NULL, NULL, NULL,
    NULL, NULL, '235新北市中和區中山路三段37巷13號16樓', NULL,
    NULL, 'B2B', '鄭惠文', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00028', '羅雅玲', NULL, NULL, NULL,
    NULL, NULL, '110台北市信義區吳興街260巷3號10樓', NULL,
    NULL, 'B2B', '羅雅玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00029', '鄭朝米', NULL, '02-29996601', NULL,
    NULL, NULL, '新北市三重區重新路五段609巷8號1樓之2', NULL,
    NULL, 'B2B', '鄭朝米', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00030', '陳國鑌', NULL, '48236951', NULL,
    NULL, NULL, '512彰化縣永靖鄉湳墘村四湳路242號', NULL,
    NULL, 'None', '陳國鑌', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00031', NULL, NULL, NULL, NULL,
    NULL, NULL, '南投市營南里銀盤路33號', NULL,
    NULL, 'B2C', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00032', '林靜宜', NULL, NULL, NULL,
    NULL, NULL, '新北市板橋區館前西路154號之2(彩券行)', NULL,
    NULL, 'B2C', '林靜宜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00033', '黃競萱', NULL, '0961-130007', NULL,
    NULL, NULL, '新北市泰山區明志路一段256巷4弄10號3樓', NULL,
    NULL, 'B2B', '黃競萱', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00034', '素貞小姐收', NULL, '08-8802330', NULL,
    '屏東縣滿州鄉和興路6-8號', NULL, '屏東縣滿州鄉和興路6-8號', '屏東縣滿州鄉和興路6-8號',
    NULL, 'B2B', '素貞小姐收', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00035', NULL, NULL, NULL, NULL,
    'OK超商台中公明店，貨到付款綠單。', NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00036', NULL, NULL, '919073339', NULL,
    NULL, NULL, '基隆市暖暖區暖暖街196巷10-1號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00037', '李玉蘭Sabrina Lee', NULL, '0953-438-481', NULL,
    '106台北市大安區仁愛路四段27巷4弄5號1樓', NULL, '106台北市大安區仁愛路四段27巷4弄5號1樓', '106台北市大安區仁愛路四段27巷4弄5號1樓',
    NULL, 'B2B', '李玉蘭Sabrina Lee', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00038', '唐曉青', NULL, '0960-536486', NULL,
    '103台北市大同區延平北路一段129號11樓之1', NULL, '103台北市大同區延平北路一段129號11樓之1', '103台北市大同區延平北路一段129號11樓之1',
    NULL, 'B2B', '唐曉青', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00039', '張瑋琦', NULL, '0961-053338', NULL,
    '新竹市經國路二段160號10樓之12', NULL, '300新竹市經國路二段160號10樓之12', NULL,
    NULL, 'B2B', '張瑋琦', '31', '貨運', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00040', NULL, NULL, NULL, NULL,
    '台中市北區學士路316號(店面B.  天怡髮型)', NULL, '台中市北區學士路316號', '台中市北區學士路316號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '000408', '王俞瑾', NULL, NULL, NULL,
    NULL, NULL, '台中市南區福田二街22巷11號', NULL,
    NULL, 'B2B', '王俞瑾', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00045', '江咨靜', NULL, '972145975', NULL,
    '台北市南港區研究院路二段128號 中央研究院 民族所', NULL, '台北市南港區研究院路二段128號 中央研究院 民族所', '台北市南港區研究院路二段128號 中央研究院 民族所',
    NULL, 'B2B', '江咨靜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00046', '林慧珍', NULL, NULL, NULL,
    NULL, NULL, '桃園市八德區忠勇街217巷2號三樓', '桃園市八德區忠勇街217巷2號三樓',
    NULL, 'B2B', '林慧珍', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00048', '朱胤慈', NULL, '934076678', NULL,
    NULL, NULL, '臺北市中正區忠孝東路一段1號', NULL,
    NULL, 'B2B', '朱胤慈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00049', NULL, NULL, '919302193', NULL,
    NULL, NULL, '宜蘭縣壯圍鄉新南三路33巷5號', '宜蘭縣壯圍鄉新南三路33巷5號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00050', '陳世玲', NULL, NULL, NULL,
    '新北市中和區安和路57號5樓', NULL, '新北市中和區安和路57號5樓', '新北市中和區安和路57號5樓',
    NULL, 'B2B', '陳世玲', '31', '物流', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00051', '江世芬', NULL, NULL, NULL,
    NULL, NULL, '243新北市泰山區仁義路222號5F', '243新北市泰山區仁義路222號5F',
    NULL, 'B2B', '江世芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00052', NULL, NULL, NULL, NULL,
    NULL, NULL, '110台北市信義區永吉路446號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00053', NULL, NULL, '972035635', NULL,
    NULL, NULL, '540南投縣南投市光華路8號', '540南投縣南投市光華路8號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00054', '游宜芬', NULL, '931342883', NULL,
    NULL, NULL, '105台北市松山區延壽街422號5樓', '105台北市松山區延壽街422號5樓',
    NULL, 'B2B', '游宜芬', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00055', NULL, NULL, '919395266', NULL,
    NULL, NULL, '新北市中和區復光路280巷1弄12之1號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00057', '宋孟芬', NULL, '961366361', NULL,
    NULL, NULL, '408台中市南屯區公益路二段101號13樓之五', '408台中市南屯區公益路二段101號13樓之五',
    NULL, 'None', '宋孟芬', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00058', '江小川', NULL, '0909-431-949', NULL,
    '埔里鎮北環路246巷28號', NULL, '埔里鎮北環路246巷28號', '埔里鎮北環路246巷28號',
    NULL, 'B2B', '江小川', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00059', '曾光明', NULL, NULL, NULL,
    NULL, '545.0', '南投縣埔里鎮西安路一段523巷21號', NULL,
    NULL, 'B2B', '曾光明', '31', '自取', NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00060', NULL, NULL, '0972298882', NULL,
    NULL, NULL, '新竹縣竹東鎮自強路二十三號六樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00061', '呂瓊瑜', NULL, '935875149', NULL,
    NULL, NULL, '242新北市新莊區新泰路304號8樓', NULL,
    NULL, 'B2B', '呂瓊瑜', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00062', '張維纖', NULL, '910625607', NULL,
    '408台中市南屯區文心南三路711巷9號', NULL, '408台中市南屯區文心南三路711巷9號', '408台中市南屯區文心南三路711巷9號',
    NULL, 'B2B', '張維纖', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00063', 'One Ten食分之一餐館', NULL, '02-27201838', NULL,
    '台北市信義區仁愛路四段458號1樓', NULL, '台北市信義區仁愛路四段458號1樓', '台北市信義區仁愛路四段458號1樓',
    NULL, 'B2B', 'One Ten食分之一餐館', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00064', '有限責任台灣主婦聯盟生活消費合作社', NULL, NULL, NULL,
    NULL, NULL, '新北市三重區重新路5段408巷18號 台中分社 台中市烏日區溪南路二段68巷58號 台南分社 台南市歸仁區看東里中山路一段237號', '新北市三重區重新路5段408巷18號 產品部採購收',
    '18492800', 'B2B', '有限責任台灣主婦聯盟生活消費合作社', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00067', '石雅孅', NULL, '936456043', NULL,
    '106台北市大安區羅斯福路三段37號15樓', NULL, '106台北市大安區羅斯福路三段37號15樓', '106台北市大安區羅斯福路三段37號15樓',
    NULL, 'B2B', '石雅孅', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00080', '林小麗', NULL, NULL, NULL,
    NULL, NULL, '新竹縣竹東鎮生產街78巷22號', NULL,
    NULL, 'B2B', '林小麗', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00081', '田麗芬', NULL, '975137990', NULL,
    NULL, NULL, '新竹縣竹東鎮和江街47巷33號', NULL,
    NULL, 'B2B', '田麗芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00082', '鳳麗華', NULL, '930875667', NULL,
    NULL, NULL, '新竹縣竹東鎮大明路296號', NULL,
    NULL, 'B2B', '鳳麗華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00083', '賴素貞', NULL, '978708277', NULL,
    NULL, NULL, '新竹縣竹東鎮五豐里忠孝街71巷8號', NULL,
    NULL, 'B2B', '賴素貞', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00084', '甘星宇', NULL, '971251561', NULL,
    NULL, NULL, '新竹縣竹東鎮東峰路350巷69號', NULL,
    NULL, 'B2B', '甘星宇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00085', '詹琍敏', NULL, '965072612', NULL,
    NULL, NULL, '新竹縣竹東鎮公園路170巷3弄3號', NULL,
    NULL, 'B2B', '詹琍敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00086', '胡幼昭', NULL, '920755210', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '胡幼昭', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00087', '蔡巧婷', NULL, '911088893', NULL,
    NULL, '807.0', '高雄市三民區澄平街256號4樓2', NULL,
    NULL, 'B2B', '蔡巧婷', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00088', '連莉芳', NULL, '933884741', NULL,
    '新北市中山路一段161號6樓(新聞局行政科)', '220.0', '新北市中山路一段161號6樓(新聞局行政科)', '新北市中山路一段161號6樓(新聞局行政科)',
    NULL, 'B2B', '連莉芳', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00089', '羅佩怡', NULL, '983328302', NULL,
    NULL, '813.0', '高雄市左營區新莊一路15號10樓', '高雄市左營區新莊一路15號10樓',
    NULL, 'B2B', '羅佩怡', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00090', '呂瑞珍', NULL, '228211416', NULL,
    NULL, '112.0', '臺北市北投區懷德街105巷14號ㄧ樓', '臺北市北投區懷德街105巷14號ㄧ樓',
    NULL, 'B2B', '呂瑞珍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00091', '陳聖芬', NULL, '928833632', NULL,
    NULL, '40650.0', '台中市北屯區文昌東十一街26號1樓', '台中市北屯區文昌東十一街26號1樓',
    NULL, 'B2B', '陳聖芬', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00092', '李文心', NULL, '937562276', NULL,
    '高雄市鼓山區翠華路279號12F之一', '804.0', '高雄市鼓山區翠華路279號12F之一', '高雄市鼓山區翠華路279號12F之一',
    NULL, 'B2B', '李文心', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00093', '謝惠娟', NULL, '958638316', NULL,
    NULL, '235.0', '新北市中和區景平路71-7號18樓之2', NULL,
    NULL, 'B2B', '謝惠娟', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00094', '伊萬納威', NULL, '02-82366023', NULL,
    NULL, '116.0', '臺北市文山區試院路1號', NULL,
    NULL, 'B2B', '伊萬納威', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00095', '趙奕瑋', NULL, '955326251', NULL,
    NULL, '241.0', '新北市三重區重新路五段467號', NULL,
    NULL, 'B2B', '趙奕瑋', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00096', '林和君', NULL, '935061928', NULL,
    NULL, '600.0', '嘉義市東區金龍街63號9樓之1', NULL,
    NULL, 'B2B', '林和君', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00097', '廖婉汝', NULL, '976551159', NULL,
    NULL, NULL, '台中市北屯區平興街140號2樓', NULL,
    NULL, 'B2B', '廖婉汝', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00098', '李蔚藍', NULL, '970205205', NULL,
    NULL, '251.0', '新北市淡水區自強路369號11F', NULL,
    NULL, 'B2B', '李蔚藍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00099', '鄭月姍', NULL, '975832972', NULL,
    NULL, NULL, '新竹市關東路233號7樓', NULL,
    NULL, 'B2B', '鄭月姍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00100', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00101', '埔里鎮農會購物中心', NULL, '049-2986421#220', NULL,
    '南投縣埔里鎮西安路一段6號', '545.0', '南投縣埔里鎮西安路一段6號', '南投縣埔里鎮西安路一段6號',
    '19261004', 'B2B', '埔里鎮農會購物中心', '25', '物流', NULL,
    category_consignment, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00102', NULL, NULL, NULL, NULL,
    '545南投縣埔里鎮鐵山路1號', NULL, '545南投縣埔里鎮鐵山路1號', '545南投縣埔里鎮鐵山路1號',
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00104', '蘇雯祺', NULL, '988801633', NULL,
    NULL, NULL, '235新北市中和區景平路676號5樓', '235新北市中和區景平路676號5樓',
    NULL, 'B2B', '蘇雯祺', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00105', NULL, NULL, '02-28588488', NULL,
    NULL, NULL, '112臺北市北投區關渡路26號10F', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00106', '吳偉民', NULL, '912600135', NULL,
    NULL, NULL, '台中市龍井區遠東街191巷21號', NULL,
    NULL, 'B2B', '吳偉民', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00107', '劉育育', NULL, '987832883', NULL,
    NULL, NULL, '358苗栗縣苑裡鎮房裡里13鄰北房5-6號', NULL,
    NULL, 'B2B', '劉育育', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00109', '梁宇萍', NULL, '911304124', NULL,
    NULL, NULL, '116臺北市文山區木柵路2段109巷100弄78號15樓', NULL,
    NULL, 'B2B', '梁宇萍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00110', NULL, NULL, '968626350', NULL,
    NULL, NULL, '251新北市淡水區北新路141巷60弄27號9樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00112', NULL, NULL, '975225494', NULL,
    '220新北市板橋區大觀路三段220巷16號5樓', NULL, '220新北市板橋區大觀路三段220巷16號5樓', '220新北市板橋區大觀路三段220巷16號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00113', '施蓓汝', NULL, '912240670', NULL,
    '新北市三重區光復路二段17巷19號', NULL, '新北市三重區光復路二段17巷19號', '新北市三重區光復路二段17巷19號',
    NULL, 'B2B', '施蓓汝', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00114', NULL, NULL, '913165935', NULL,
    '新北市板橋區民有街106號3樓', NULL, '新北市板橋區民有街106號3樓', '新北市板橋區民有街106號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00115', '黃美榆', NULL, '921618383', NULL,
    NULL, NULL, '新北市中和區泰和街44巷42號4樓', NULL,
    NULL, 'B2B', '黃美榆', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00116', '梁仲昇', NULL, '227990131', NULL,
    NULL, NULL, '114臺北市內湖區江南街89巷16號5F', NULL,
    NULL, 'B2B', '梁仲昇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00117', '吳仰玲', NULL, '987261750', NULL,
    NULL, NULL, '242新北市新莊區中華路一段82號', NULL,
    NULL, 'B2B', '吳仰玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00118', '張慧敏', NULL, '911565201', NULL,
    NULL, NULL, '114臺北市內湖區東湖路106巷7弄44號3樓', NULL,
    NULL, 'B2B', '張慧敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00119', '郭佩宜', NULL, '226669011', NULL,
    NULL, NULL, '231新北市新店區花園一路3段41-1號（32號對面樓梯上去）', NULL,
    NULL, 'B2B', '郭佩宜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00120', '陳碧珍', NULL, '0905-327-773', NULL,
    NULL, NULL, '100臺北市中正區板溪里晉江街4巷3-11號4樓', NULL,
    NULL, 'B2B', '陳碧珍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00121', '陳惠君', NULL, '975215661', NULL,
    NULL, NULL, '300新竹市北區金雅路106號2樓之一', NULL,
    NULL, 'B2B', '陳惠君', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00122', '王啓彰', NULL, '04 23148258', NULL,
    NULL, NULL, '407臺中市西屯區洛陽路125巷41號2樓之一', NULL,
    NULL, 'B2B', '王啓彰', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00123', '莊欣瑜', NULL, '928943866', NULL,
    NULL, NULL, '234新北市永和區博愛街31巷6號', NULL,
    NULL, 'B2B', '莊欣瑜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00124', '卓可欣', NULL, '903067973', NULL,
    '新北市板橋區民生路三段321號5樓', NULL, '新北市板橋區民生路三段321號5樓', '新北市板橋區民生路三段321號5樓',
    NULL, 'B2B', '卓可欣', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00125', '羅佩琪', NULL, '952371411', NULL,
    NULL, NULL, '234新北市永和區環河東路四段28號2樓', NULL,
    NULL, 'B2B', '羅佩琪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00126', '李宛蓁', NULL, '989094779', NULL,
    NULL, NULL, '106臺北市大安區瑞安街111號4樓', NULL,
    NULL, 'B2B', '李宛蓁', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00127', NULL, NULL, '919835170', NULL,
    '407臺中市西屯區青海路一段142-1號', NULL, '407臺中市西屯區青海路一段142-1號', '407臺中市西屯區青海路一段142-1號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00128', NULL, NULL, '963326558', NULL,
    NULL, NULL, '新北市淡水區中山北路三段31巷76號2樓', NULL,
    NULL, 'B2B', NULL, '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00129', '黃嘉蘋', NULL, '229205906', NULL,
    '235新北市中和區中和路350巷12弄4號2樓', NULL, '235新北市中和區中和路350巷12弄4號2樓', '235新北市中和區中和路350巷12弄4號2樓',
    NULL, 'B2B', '黃嘉蘋', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00130', '高瑜廷', NULL, '919215964', NULL,
    NULL, NULL, '116臺北市文山區興隆路三段207巷12弄15號2樓', NULL,
    NULL, 'B2B', '高瑜廷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00131', '趙佩芷', NULL, '920521554', NULL,
    NULL, NULL, '241新北市三重區忠孝路2段50號7樓', NULL,
    NULL, 'B2B', '趙佩芷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00132', '劉瀠嘉', NULL, '911822047', NULL,
    NULL, NULL, '236新北市土城區236新北市土城區青雲路151巷23號7樓', NULL,
    NULL, 'B2B', '劉瀠嘉', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00133', '沈鑫妤', NULL, '55340310', NULL,
    NULL, NULL, '斗六市大同路205號', NULL,
    NULL, 'B2B', '沈鑫妤', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00134', '劉倩妏', NULL, '921253723', NULL,
    NULL, NULL, '114臺北市內湖區文湖街21巷88-1號8樓', '114臺北市內湖區文湖街21巷88-1號8樓',
    NULL, 'B2B', '劉倩妏', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00135', NULL, NULL, '958513908', NULL,
    NULL, NULL, '402臺中市南區文心南路901巷13號13樓之1', '402臺中市南區文心南路901巷13號13樓之1',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00136', '林宜錚', NULL, '921276483', NULL,
    NULL, NULL, '404臺中市北區太原北路88號7樓-1', '404臺中市北區太原北路88號7樓-1',
    NULL, 'B2B', '林宜錚', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00137', '林潔佑', NULL, '912557212', NULL,
    NULL, NULL, '台中市沙鹿區晉文路301巷3號203房', '台中市沙鹿區晉文路301巷3號203房',
    NULL, 'B2B', '林潔佑', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00138', NULL, NULL, '931089237', NULL,
    NULL, NULL, '235新北市中和區民德路164號14樓', '235新北市中和區民德路164號14樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00139', NULL, NULL, '988279912', NULL,
    NULL, NULL, '116臺北市文山區景興路274號3樓之12', '116臺北市文山區景興路274號3樓之12',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00140', NULL, NULL, '02-23918714', NULL,
    NULL, NULL, '100臺北市中正區仁愛路二段20巷2號4樓', '100臺北市中正區仁愛路二段20巷2號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00141', '陳信好', NULL, '966350516', NULL,
    NULL, NULL, '202基隆市中正區新豐街161巷10號', '202基隆市中正區新豐街161巷10號',
    NULL, 'B2B', '陳信好', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00142', '林鈺璇', NULL, '921669711', NULL,
    NULL, NULL, '351苗栗縣翠亨路160號6樓', '351苗栗縣翠亨路160號6樓',
    NULL, 'B2B', '林鈺璇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00143', '李文馨', NULL, '02-22197335', NULL,
    NULL, NULL, '23150新北市新店區中央六街88號2樓', '23150新北市新店區中央六街88號2樓',
    NULL, 'B2B', '李文馨', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00144', '林向耘', NULL, '932374559', NULL,
    NULL, NULL, '300新竹市北區東大路二段65巷65號3樓之一', '300新竹市北區東大路二段65巷65號3樓之一',
    NULL, 'B2B', '林向耘', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00145', '徐聖輝', NULL, '983641169', NULL,
    NULL, NULL, '981花蓮縣玉里鎮北平街一號', '981花蓮縣玉里鎮北平街一號',
    NULL, 'B2B', '徐聖輝', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00146', '余眾', NULL, '921801226', NULL,
    NULL, NULL, '205基隆市暖暖區暖碇路15巷48號', '205基隆市暖暖區暖碇路15巷48號',
    NULL, 'B2B', '余眾', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00147', '林意玟', NULL, '912939420', NULL,
    NULL, NULL, '542南投縣草屯鎮中正路1646巷8號', '542南投縣草屯鎮中正路1646巷8號',
    NULL, 'B2B', '林意玟', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00148', '程雅芳', NULL, '928203750', NULL,
    NULL, NULL, '241新北市三重區五華街21巷37號3樓', '241新北市三重區五華街21巷37號3樓',
    NULL, 'B2B', '程雅芳', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00149', '潘韻如', NULL, '958007932', NULL,
    NULL, NULL, '231新北市新店區新北市新店區中央路131號', '231新北市新店區新北市新店區中央路131號',
    NULL, 'B2B', '潘韻如', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00150', '劉玉萍', NULL, '932610518', NULL,
    NULL, NULL, '106臺北市大安區安和路二段39號8樓', '106臺北市大安區安和路二段39號8樓',
    NULL, 'B2B', '劉玉萍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00151', '徐佳佳', NULL, '906280388', NULL,
    NULL, NULL, '324桃園市平鎮區324桃園市平鎮區中央路23號大學之星313室', '324桃園市平鎮區324桃園市平鎮區中央路23號大學之星313室',
    NULL, 'B2B', '徐佳佳', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00152', '柯緯倫', NULL, '229272521', NULL,
    NULL, NULL, '234新北市永和區永亨路102巷1號3樓之1', '234新北市永和區永亨路102巷1號3樓之1',
    NULL, 'B2B', '柯緯倫', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00153', '陳孝慈', NULL, '972242631', NULL,
    NULL, NULL, '100臺北市中正區台北市中正區和平西路一段59號5樓之15, 台北市', '100臺北市中正區台北市中正區和平西路一段59號5樓之15, 台北市',
    NULL, 'B2B', '陳孝慈', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00154', '簡銘陞', NULL, '492338485', NULL,
    NULL, NULL, '542南投縣草屯鎮中興路381號', '542南投縣草屯鎮中興路381號',
    NULL, 'B2B', '簡銘陞', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00155', '徐明瑋', NULL, '910301402', NULL,
    NULL, NULL, '台南市東區長榮路三段88號8樓之2', '台南市東區長榮路三段88號8樓之2',
    NULL, 'B2B', '徐明瑋', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00156', '孫嘉豪', NULL, '289833176', NULL,
    NULL, NULL, '241新北市三重區中正北路518號6樓', '241新北市三重區中正北路518號6樓',
    NULL, 'B2B', '孫嘉豪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00157', '王基瑋', NULL, '921550807', NULL,
    NULL, NULL, '235新北市景新街230巷1號5樓', NULL,
    NULL, 'B2B', '王基瑋', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00158', '柯涵智', NULL, '02-22062641', NULL,
    NULL, NULL, '242新北市新莊區新樹路257巷4號', NULL,
    NULL, 'B2B', '柯涵智', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00159', '林亞萱', NULL, '927836768', NULL,
    NULL, NULL, '114臺北市內湖區民權東路六段124號2樓', '114臺北市內湖區民權東路六段124號2樓',
    NULL, 'B2B', '林亞萱', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00160', '陳星妘', NULL, '932319818', NULL,
    NULL, NULL, '新北市新店區吉祥街六巷八號一樓', '新北市新店區吉祥街六巷八號一樓',
    NULL, 'B2B', '陳星妘', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00161', '任慧芳', NULL, '966407034', NULL,
    NULL, NULL, '220新北市板橋區中正路67號11樓', NULL,
    NULL, 'B2B', '任慧芳', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00163', '張文實', NULL, '918912253', NULL,
    '400臺中市中區北區文心路四段182號9樓之8', NULL, '400臺中市中區北區文心路四段182號9樓之8', '400臺中市中區北區文心路四段182號9樓之8',
    NULL, 'B2B', '張文實', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00165', '翁心靜', NULL, '933635558', NULL,
    NULL, NULL, '114臺北市內湖區康寧路三段190巷35號8樓之10', '114臺北市內湖區康寧路三段190巷35號8樓之10',
    NULL, 'B2B', '翁心靜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00167', NULL, NULL, '906189989', NULL,
    NULL, NULL, '220新北市板橋區三民路二段正泰四巷11號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00168', '潘信佑', NULL, '912095897', NULL,
    NULL, NULL, '804高雄市鼓山區中華一路317巷26號', '804高雄市鼓山區中華一路317巷26號',
    NULL, 'None', '潘信佑', '1', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00170', '謝美圓', NULL, '02-89263756', NULL,
    NULL, NULL, '234新北市永和區博愛街32巷9號2樓', '234新北市永和區博愛街32巷9號2樓',
    NULL, 'B2B', '謝美圓', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00171', '馮台筠', NULL, '02-29646038', NULL,
    '新北市中和區德光路27巷34弄1號', NULL, '新北市中和區德光路27巷34弄1號', '新北市中和區德光路27巷34弄1號',
    NULL, 'B2B', '馮台筠', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00172', '黃儀芳', NULL, '911579192', NULL,
    NULL, NULL, '新北市板橋區公園街24號2樓', '新北市板橋區公園街24號2樓',
    NULL, 'B2B', '黃儀芳', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00173', '宋逢欣', NULL, '988681693', NULL,
    NULL, NULL, '新北市三重區新北大道一段133巷6號10樓', NULL,
    NULL, 'B2B', '宋逢欣', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00174', '黃麗美', NULL, '02-22577183', NULL,
    NULL, NULL, '新北市板橋區幸福路32巷2弄22號2樓', NULL,
    NULL, 'B2B', '黃麗美', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00175', '劉靜璇', NULL, '922879893', NULL,
    NULL, NULL, '新北市林口區八德路242號7樓', NULL,
    NULL, 'B2B', '劉靜璇', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00176', '劉芳芷', NULL, NULL, NULL,
    NULL, NULL, '新竹市東區金雅三街97號3樓之5', NULL,
    NULL, 'B2B', '劉芳芷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00177', '王憶婷', NULL, '953124578', NULL,
    NULL, NULL, '台北市文山區木新路三段81號3樓', NULL,
    NULL, 'B2B', '王憶婷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00178', '柯瑞文', NULL, '921577280', NULL,
    NULL, NULL, '新北市永和區中興街133巷15號3F', '新北市永和區中興街133巷15號3F',
    NULL, 'B2B', '柯瑞文', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00179', '朱美慧', NULL, '29738456', NULL,
    NULL, NULL, '新北市三重區正義南路123號七樓', NULL,
    NULL, 'B2B', '朱美慧', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00180', '吳佩其', NULL, '920272820', NULL,
    NULL, NULL, '新北市中和區景平路392號7樓之7', NULL,
    NULL, 'B2B', '吳佩其', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00181', '李倩玟', NULL, '988531097', NULL,
    NULL, NULL, '高雄市鼓山區馬卡道路395號四樓', NULL,
    NULL, 'B2B', '李倩玟', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00182', '郭芬郁', NULL, '227720556', NULL,
    NULL, NULL, '台北市大安區忠孝東路四段181巷7弄3號6樓', NULL,
    NULL, 'B2B', '郭芬郁', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00183', '林科帆', NULL, '227089482', NULL,
    NULL, NULL, '台北市大安區建國南路2段91號13樓', NULL,
    NULL, 'B2B', '林科帆', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00184', '高逸芬', NULL, '928612173', NULL,
    NULL, NULL, '110臺北市信義區110臺北市信義區永吉路79號5樓', '110臺北市信義區110臺北市信義區永吉路79號5樓',
    NULL, 'B2B', '高逸芬', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00185', '林庭妤', NULL, '958106253', NULL,
    NULL, NULL, '234新北市永和區民有街67巷13號11樓', '234新北市永和區民有街67巷13號11樓',
    NULL, 'B2B', '林庭妤', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00186', '張寶琴', NULL, '912566680', NULL,
    NULL, NULL, '242新北市新莊區思源路370巷10號13樓 越世紀大樓', '242新北市新莊區思源路370巷10號13樓 越世紀大樓',
    NULL, 'B2B', '張寶琴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00188', '張恩榕', NULL, '932181042', NULL,
    NULL, NULL, '406臺中市北屯區長生巷29號', '406臺中市北屯區長生巷29號',
    NULL, 'B2B', '張恩榕', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00189', '魏伯亘', NULL, '932242118', NULL,
    NULL, NULL, '220新北市板橋區220新北市板橋區四維路268號5樓502室', '220新北市板橋區220新北市板橋區四維路268號5樓502室',
    NULL, 'B2B', '魏伯亘', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00190', '張家瑜', NULL, '921770821', NULL,
    NULL, NULL, '115臺北市南港區南港路二段60巷19號7樓之16', '115臺北市南港區南港路二段60巷19號7樓之16',
    NULL, 'B2B', '張家瑜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00191', '朱惠苓', NULL, '911715142', NULL,
    NULL, NULL, '235新北市中和區圓通路305巷29弄14號5樓', '235新北市中和區圓通路305巷29弄14號5樓',
    NULL, 'B2B', '朱惠苓', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00198', '邱淑勤', NULL, '963379592', NULL,
    NULL, NULL, '407臺中市西屯區台灣大道四段1140號13樓之1', '407臺中市西屯區台灣大道四段1140號13樓之1',
    NULL, 'B2B', '邱淑勤', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00199', '詹美倫', NULL, '0426990432', NULL,
    '臺中市大德二街15號', '432.0', '臺中市大德二街15號', '臺中市大德二街15號',
    NULL, 'B2B', '詹美倫', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00200', '周星妤', NULL, '929951060', NULL,
    NULL, NULL, '116臺北市文山區景明街11巷6弄10號一樓', '116臺北市文山區景明街11巷6弄10號一樓',
    NULL, 'B2B', '周星妤', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00201', '柯惠萍', NULL, '916099348', NULL,
    NULL, NULL, '334桃園市八德區建國路133巷1弄2號4樓', '334桃園市八德區建國路133巷1弄2號4樓',
    NULL, 'B2B', '柯惠萍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00202', '張婉琪', NULL, '988245405', NULL,
    NULL, NULL, '830高雄市鳳山區文化西路88巷2號3號', '830高雄市鳳山區文化西路88巷2號3號',
    NULL, 'B2B', '張婉琪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00203', '陳翰堂', NULL, '986503734', NULL,
    NULL, NULL, '408臺中市南屯區文心路一段216號9樓3', '408臺中市南屯區文心路一段216號9樓3',
    NULL, 'B2B', '陳翰堂', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00204', '張敬永', NULL, '223570067', NULL,
    NULL, NULL, '106臺北市大安區潮州街47號5樓', '106臺北市大安區潮州街47號5樓',
    NULL, 'B2B', '張敬永', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00205', '胡郁欣', NULL, '937878740', NULL,
    NULL, NULL, '234新北市永和區234新北市永和區中和路519巷6號5樓', '234新北市永和區234新北市永和區中和路519巷6號5樓',
    NULL, 'B2B', '胡郁欣', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00206', '王燕妸', NULL, '933307816', NULL,
    NULL, NULL, '820高雄市岡山區維新東街35號', '820高雄市岡山區維新東街35號',
    NULL, 'B2B', '王燕妸', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00207', '黃淇風', NULL, '984228371', NULL,
    NULL, NULL, '950臺東縣臺東市連航路51巷2弄26號4樓之2', '950臺東縣臺東市連航路51巷2弄26號4樓之2',
    NULL, 'B2B', '黃淇風', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00208', '曹雲嫿', NULL, '952456606', NULL,
    NULL, NULL, '235新北市中和區235新北市中和區中安街40巷6號6樓', '235新北市中和區235新北市中和區中安街40巷6號6樓',
    NULL, 'B2B', '曹雲嫿', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00210', '張舒婷', NULL, '919210586', NULL,
    NULL, NULL, '220新北市板橋區幸福路60巷38號2樓', '220新北市板橋區幸福路60巷38號2樓',
    NULL, 'B2B', '張舒婷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00211', '高一菁', NULL, '933025499', NULL,
    NULL, NULL, '251新北市淡水區中正路二段34號13樓', '251新北市淡水區中正路二段34號13樓',
    NULL, 'B2B', '高一菁', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00212', '曹廷薇', NULL, '939313198', NULL,
    NULL, NULL, '110臺北市信義區福德街272號2樓', '110臺北市信義區福德街272號2樓',
    NULL, 'B2B', '曹廷薇', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00213', '鄭怡雯', NULL, '937177671', NULL,
    NULL, NULL, '106臺北市大安區浦城街13巷11號2樓', '106臺北市大安區浦城街13巷11號2樓',
    NULL, 'B2B', '鄭怡雯', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00214', '李金龍', NULL, '925043288', NULL,
    NULL, NULL, '900屏東縣屏東市霧台鄉好茶村古茶柏安街17巷5號', '900屏東縣屏東市霧台鄉好茶村古茶柏安街17巷5號',
    NULL, 'B2B', '李金龍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00215', '林威宇', NULL, NULL, NULL,
    '235新北市中和區235新北市中和區景安路79巷37弄21-1號', NULL, '235新北市中和區235新北市中和區景安路79巷37弄21-1號', '235新北市中和區235新北市中和區景安路79巷37弄21-1號',
    NULL, 'B2B', '林威宇', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00216', '吳玉蓮', NULL, NULL, NULL,
    '116臺北市文山區指南路二段45巷9弄一號六樓', NULL, '116臺北市文山區指南路二段45巷9弄一號六樓', '116臺北市文山區指南路二段45巷9弄一號六樓',
    NULL, 'B2B', '吳玉蓮', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00217', '黃語華', NULL, NULL, NULL,
    '302新竹縣竹北市復興三路二段82號', NULL, '302新竹縣竹北市復興三路二段82號', '302新竹縣竹北市復興三路二段82號',
    NULL, 'B2B', '黃語華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00218', '林秀娟', NULL, '933786742', NULL,
    '台北市汀卅路2段252號1F', NULL, '台北市汀卅路2段252號1F', '台北市汀卅路2段252號1F',
    NULL, 'B2B', '林秀娟', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00219', '何敏慧', NULL, '953670508', NULL,
    NULL, NULL, '235新北市中和區壽德街27號4樓', NULL,
    NULL, 'B2B', '何敏慧', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00220', '台灣環境資訊協會 詹鈞貿', NULL, '953211193', NULL,
    NULL, NULL, '413臺中市霧峰區民生路296巷10弄58號', NULL,
    NULL, 'B2B', '台灣環境資訊協會 詹鈞貿', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00221', NULL, NULL, '48882582', NULL,
    NULL, NULL, '521彰化縣北斗鎮西德里舜苑街一號', NULL,
    NULL, 'B2B', NULL, '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00222', NULL, NULL, '918959730', NULL,
    NULL, NULL, '235新北市中和區景平路626巷13號', NULL,
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00223', NULL, NULL, '912262496', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00224', NULL, NULL, '912733873', NULL,
    NULL, NULL, '235新北市中和區中正路683號9樓之2', NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00225', NULL, NULL, '952733550', NULL,
    NULL, NULL, '545南投縣埔里鎮新生路15-1號', NULL,
    NULL, 'B2B', NULL, '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00226', NULL, NULL, '955943466', NULL,
    NULL, NULL, '238新北市樹林區學成路743號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00227', '蔣湘芬', NULL, '929990206', NULL,
    NULL, NULL, '新北原農工寮 新北市中和區連城路523巷7弄4號', NULL,
    NULL, 'B2B', '蔣湘芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00228', '郭曖臻', NULL, '972035635', NULL,
    NULL, NULL, '南投縣南投市光華路8號', NULL,
    NULL, 'B2B', '郭曖臻', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00229', NULL, NULL, '910858696', NULL,
    NULL, NULL, '112臺北市北投區清江路188號', NULL,
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00230', NULL, NULL, '933232523', NULL,
    NULL, NULL, '231新北市新店區寶橋路78巷20號15樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00234', '樂天訂單', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '樂天訂單', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00236', '徐麗玲', NULL, '0972117353', NULL,
    '桃園市中壢區慈惠3街155號14樓', '302.0', '桃園市中壢區慈惠3街155號14樓', '桃園市中壢區慈惠3街155號14樓',
    NULL, 'B2B', '徐麗玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00239', '劉珮君', NULL, '0919980025', NULL,
    '臺北市信義區吳興街284巷22弄37號3樓', '110.0', '臺北市信義區吳興街284巷22弄37號3樓', NULL,
    NULL, 'B2B', '劉珮君', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00240', '李信達', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '李信達', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00241', '王經武', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '王經武', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00242', '林松達', NULL, '0932024980', NULL,
    '248新北市五股區民義路一段85之3號10樓', NULL, '248新北市五股區民義路一段85之3號10樓', '248新北市五股區民義路一段85之3號10樓',
    NULL, 'B2B', '林松達', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00243', '陳玉苹', NULL, '0975120845', NULL,
    '406臺中市北屯區文昌三街83-4號6樓之2', NULL, '406臺中市北屯區文昌三街83-4號6樓之2', '406臺中市北屯區文昌三街83-4號6樓之2',
    NULL, 'B2B', '陳玉苹', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00244', NULL, NULL, NULL, NULL,
    '新北市八里區龍米路一段210號5樓之六', NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00245', '真食手作', NULL, '0226227450', NULL,
    '新北市淡水區中正路11-9號', '251.0', '新北市淡水區中正路11-9號', '新北市淡水區中正路11-9號',
    '53535587', 'B2B', '真食手作', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00246', '李鈺田', NULL, '0910475039', NULL,
    '苗栗縣頭份市中興里大仁街7號', NULL, '苗栗縣頭份市中興里大仁街7號', '苗栗縣頭份市中興里大仁街7號',
    NULL, 'B2B', '李鈺田', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00247', '曾眉臻', NULL, '0985766311', NULL,
    '臺中市北區漢口路四段210號', '404.0', '臺中市北區漢口路四段210號', '臺中市北區漢口路四段210號',
    NULL, 'B2B', '曾眉臻', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00248', '馮啟岱', NULL, '0910122535', NULL,
    '新北市中和區景平路259巷2號3樓', NULL, '新北市中和區景平路259巷2號3', '新北市中和區景平路259巷2號3',
    NULL, 'B2B', '馮啟岱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00249', '原味雜貨店', NULL, NULL, NULL,
    '台北市內湖區環山路一段32號B1', NULL, '台北市內湖區環山路一段32號B1', '台北市內湖區環山路一段32號B1',
    NULL, 'B2B', '原味雜貨店', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00250', NULL, NULL, '0989070585', NULL,
    '臺北市信義區信義路四段395巷6弄10號11F-1', NULL, '臺北市信義區信義路四段395巷6弄10號11F-1', '臺北市信義區信義路四段395巷6弄10號11F-1',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00251', NULL, NULL, '0936428971', NULL,
    '新北市中和區南華路70號6樓之1', NULL, '新北市中和區南華路70號6樓之1', '新北市中和區南華路70號6樓之1',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00252', '邀賀良善有限公司', NULL, NULL, NULL,
    '台北市大同區哈密街111號', NULL, '台北市大同區哈密街111號', '台北市大同區哈密街111號',
    '54980403', 'B2B', '邀賀良善有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00253', '地坊餐廳股份有限公司', NULL, '0976667685', NULL,
    '台中市東區復興路四段17巷12號1樓', NULL, '台中市東區復興路四段17巷12號1樓', '台中市東區復興路四段17巷12號1樓',
    '85101161', 'B2B', '地坊餐廳股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00254', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00255', '詠群工程有限公司', NULL, '0928-242738', NULL,
    '地址台北巿仁愛路四段151巷11號A 2', NULL, '地址台北巿仁愛路四段151巷11號A 2', '地址台北巿仁愛路四段151巷11號A 2',
    '53183598', 'B2B', '詠群工程有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00256', NULL, NULL, '0926196356', NULL,
    '台南市仁德區太子里4鄰太子一街33號', NULL, '台南市仁德區太子里4鄰太子一街33號', '台南市仁德區太子里4鄰太子一街33號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '00257', '政大販賣機', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '政大販賣機', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '002581', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '002582', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '002583', '蔡啓新', NULL, '0972208555', NULL,
    '708臺南市安平區建平五街131巷18弄33號', NULL, '708臺南市安平區建平五街131巷18弄33號', '708臺南市安平區建平五街131巷18弄33號',
    NULL, 'B2C', '蔡啓新', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '002584', '田莉雪', NULL, '‭0932-661-773‬', NULL,
    '台東航空站 台東市民航路1100號', NULL, '台東航空站 台東市民航路1100號', '台東航空站 台東市民航路1100號',
    NULL, 'B2C', '田莉雪', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0040010', NULL, NULL, '0938631699', NULL,
    NULL, NULL, '嘉義縣六腳鄉南宮路227巷38號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0040011', '錦山蔬果行', NULL, NULL, NULL,
    '南投縣埔里鎮仁愛路325號', NULL, '南投縣埔里鎮仁愛路325號', '南投縣埔里鎮仁愛路325號',
    NULL, 'B2B', '錦山蔬果行', '25', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '01', '黃來傳', NULL, '0928980811', NULL,
    NULL, NULL, '彰化縣田中鎮中興街68號', NULL,
    NULL, 'B2B', '黃來傳', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '010', '陳靜芬', NULL, '0912606388', NULL,
    '臺中市北屯區中清路二段858巷9號', NULL, '臺中市北屯區中清路二段858巷9號', '臺中市北屯區中清路二段858巷9號',
    NULL, 'B2B', '陳靜芬', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '012', NULL, NULL, '0986210553', NULL,
    '臺北市松山區撫遠街249巷2號5樓', NULL, '臺北市松山區撫遠街249巷2號5樓', '臺北市松山區撫遠街249巷2號5樓',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '013', '譚莉莉', NULL, '0972290209', NULL,
    '新北市林口區文化三路2段38號2樓之3', NULL, '新北市林口區文化三路2段38號2樓之3', '新北市林口區文化三路2段38號2樓之3',
    NULL, 'B2B', '譚莉莉', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '02', '林渝馨', NULL, '0953-208804', NULL,
    NULL, NULL, '台南市永康區大橋一街47之1號10樓之1', '台南市永康區大橋一街47之1號10樓之1',
    NULL, 'B2B', '林渝馨', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '0213', '羅鈺雯', NULL, '0988130049', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '羅鈺雯', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '03', '陳彩潔', NULL, '0228716695', NULL,
    NULL, NULL, '臺北市士林區中山北路七段14巷61弄3號2 F', '臺北市士林區中山北路七段14巷61弄3號2 F',
    NULL, 'B2B', '陳彩潔', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '04', '邱瓊萱', NULL, '0928273928', NULL,
    NULL, NULL, '112臺北市北投區溫泉路68巷6弄12號9樓', '112臺北市北投區溫泉路68巷6弄12號9樓',
    NULL, 'B2B', '邱瓊萱', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '05', '彭哈勇', NULL, '0973-935575', NULL,
    NULL, NULL, '310新竹縣竹東鎮幸福路121巷14號12樓', '310新竹縣竹東鎮幸福路121巷14號12樓',
    NULL, 'B2B', '彭哈勇', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '06', '鄭芝羽', NULL, '0970-005218', NULL,
    NULL, NULL, '臺北市士林區通河東街一段41號3樓', '臺北市士林區通河東街一段41號3樓',
    NULL, 'B2B', '鄭芝羽', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '07', '網路家庭國際資訊股份有限公司', NULL, '02-27000898 #2488', NULL,
    NULL, NULL, NULL, NULL,
    '16606102', 'B2B', '網路家庭國際資訊股份有限公司', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '100011', '黃思穎', NULL, '982529754', NULL,
    NULL, NULL, '300新竹市北區金農路102號3樓之3', NULL,
    NULL, 'B2B', '黃思穎', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1002511', NULL, NULL, '960136998', NULL,
    NULL, NULL, '235新北市中和區中山路三段110號7樓之5', NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1002512', '大拙匠人食品有限公司', NULL, '0910326198', NULL,
    '台北市新生南路一段160巷11號1樓', NULL, '台北市新生南路一段160巷11號1樓', '台北市新生南路一段160巷11號1樓',
    '83287851', 'B2B', '大拙匠人食品有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140002', '曾鉦洋', NULL, '0983278540', NULL,
    NULL, NULL, '桃園市大園區南和路179號6樓', NULL,
    NULL, 'B2B', '曾鉦洋', '31', '郵寄', NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140003', NULL, NULL, '0986238162', NULL,
    '桃園市平鎮區湧安路62號', NULL, '桃園市平鎮區湧安路62號', '桃園市平鎮區湧安路62號',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140004', '常紀霖', NULL, '0976256924', NULL,
    NULL, NULL, '新北市新店區中正路700巷38號11樓', NULL,
    NULL, 'B2B', '常紀霖', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140005', NULL, NULL, '0939688515', NULL,
    '新北市新莊區富國路22巷21號6樓', NULL, '新北市新莊區富國路22巷21號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140006', '王郁盛', NULL, '0920770750', NULL,
    '新北市新莊區中平路284號15樓之1', NULL, '新北市新莊區中平路284號15樓之1', '新北市新莊區中平路284號15樓之1',
    NULL, 'B2B', '王郁盛', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140008', '唐惠齡', NULL, '0978567495', NULL,
    '新北市新莊區化成路113巷13號1樓', NULL, '新北市新莊區化成路113巷13號1樓', '新北市新莊區化成路113巷13號1樓',
    NULL, 'B2B', '唐惠齡', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140009', '白惠里', NULL, '049-2568585', NULL,
    NULL, NULL, '南投縣草屯鎮中正路486-11號', NULL,
    NULL, 'B2B', '白惠里', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140012', '潘宥崴', NULL, NULL, NULL,
    '台北市萬華區萬青街130號', NULL, '台北市萬華區萬青街130號', '台北市萬華區萬青街130號',
    NULL, 'B2B', '潘宥崴', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '114016', '廖婉如', NULL, '0979451102', NULL,
    '401臺中市東區樂業一路5號5樓之7', NULL, '401臺中市東區樂業一路5號5樓之7', NULL,
    NULL, 'B2B', '廖婉如', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140812', '蓁園農產股份有限公司', NULL, '04-25687883', NULL,
    '台中市大雅區中山八路90號', NULL, '台中市大雅區中山八路90號', '台中市大雅區中山八路90號',
    '54597245', 'B2B', '蓁園農產股份有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140818', '江昱臻', NULL, '0939975299', NULL,
    '223新北市石碇區華梵路一號明月樓226室', NULL, '223新北市石碇區華梵路一號明月樓226室', '223新北市石碇區華梵路一號明月樓226室',
    NULL, 'B2B', '江昱臻', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '11408181', '周芳懋', NULL, '0989546866', NULL,
    '363苗栗縣公館鄉館東村6鄰93-6號', NULL, '363苗栗縣公館鄉館東村6鄰93-6號', '363苗栗縣公館鄉館東村6鄰93-6號',
    NULL, 'B2B', '周芳懋', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '1140819', '謝鈺涵', NULL, '0921252005', NULL,
    NULL, NULL, '413310台中市霧峰區吉峰東路168號', '413310台中市霧峰區吉峰東路168號',
    NULL, 'B2B', '謝鈺涵', '31', NULL, NULL,
    category_personal, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20001', '二四八農學市集（股）公司', NULL, '02-28346279', NULL,
    '天母-台北市士林區德行東路280號1樓', '111.0', '天母-台北市士林區德行東路280號1樓 環球-新北市板橋區縣民大道二段7號B1', '天母-台北市士林區德行東路280號1樓',
    '29066803', 'B2B', '二四八農學市集（股）公司', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20003', '太平洋野菜工房科技股份有限公司', NULL, '02-87722901', NULL,
    '106台北市大安區忠孝東路4段285號8樓', '111.0', '台北市大安區忠孝東路四段216巷27弄16號b1', '台北市士林區士東路286巷31號',
    '53736000', 'B2B', '太平洋野菜工房科技股份有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20007', '太平洋鮮活股份有限公司', NULL, '02-87722903', NULL,
    '106台北市大安區忠孝東路4段285號8樓', '106.0', '台北市大安區仁愛路四段151巷36號B1', '106台北市大安區忠孝東路4段285號8樓',
    '54163629', 'B2B', '太平洋鮮活股份有限公司', '31', NULL, NULL,
    category_other, 'suspended'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20008', '無', NULL, '02-29302336', NULL,
    '台北市文山區興隆路二段220巷102號', '116.0', '台北市文山區興隆路二段220巷102號', '無',
    '無', 'B2B', '無', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20009', '儒門柑仔店', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '儒門柑仔店', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20010', '無', NULL, '0939-122061', NULL,
    '屏東縣潮州鎮愛國路5號', '920.0', '屏東縣潮州鎮愛國路5號', '無',
    '無', 'B2B', '無', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '200100', '統一超商股份有限公司', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    '22555003', 'B2B', '統一超商股份有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '200101', '好物取貨店', NULL, '0988234430', NULL,
    '臺北市中山區大直街52巷18號', '104.0', '臺北市中山區大直街52巷18號', NULL,
    NULL, 'B2B', '好物取貨店', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '200102', '學思行數位行銷股份有限公司學思行數位行銷股份有限公司', NULL, '0266177599#105', NULL,
    NULL, NULL, '新北市樹林區味王街1-25號2樓', NULL,
    NULL, 'B2B', '學思行數位行銷股份有限公司學思行數位行銷股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20012', '瑞穗小舖', NULL, '02-27904895', NULL,
    '台北市內湖區星雲街108號', '114.0', '台北市內湖區星雲街108號', '台北市內湖區星雲街108號',
    '48991944', 'B2B', '瑞穗小舖', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '200150', '蔬舒純植生活飲食有限公司', NULL, '03 667 0050', NULL,
    '新竹縣竹北市文興路205號', NULL, '新竹縣竹北市文興路205號', '新竹縣竹北市文興路205號',
    '90271518', 'B2B', '蔬舒純植生活飲食有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20017', '無', NULL, '02-22119971', NULL,
    '新北市新店區僑信路26號1樓', '231.0', '新北市新店區安民街164號1樓', '無',
    '無', 'None', '無', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20022', '無', NULL, '0919292925', NULL,
    '新北市新莊區化成路32號3樓', '242.0', '新北市新莊區化成路32號3樓', '無',
    '無', 'None', '無', '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20047', '無', NULL, '0926-828207', NULL,
    '404台中市北區中清路一段101號', '404.0', '404台中市北區中清路一段101號', '404台中市北區中清路一段101號',
    '無', 'B2B', '無', '31', '宅配', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20048', '插角國小', NULL, '02-26720230#823', NULL,
    '新北市三峽區插角里插角路39號', '237.0', '新北市三峽區插角里插角路39號', '新北市三峽區插角里插角路39號',
    '34200463', 'B2B', '插角國小', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20049', '插角國小金敏分校', NULL, '02-26720462#13蔡''''S', NULL,
    '237新北市三峽區金敏路66號', '237.0', '237新北市三峽區金敏路66號', '237新北市三峽區金敏路66號',
    NULL, 'None', '插角國小金敏分校', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20050', '農來寶。安心吃', NULL, NULL, NULL,
    '新北市中和區安樂路217巷6號', NULL, '新北市中和區安樂路217巷6號', '新北市三峽區中華路3巷12號8樓',
    NULL, 'B2B', '農來寶。安心吃', '31', '自取', 'https://www.facebook.com/line.bao/',
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20055', '立朝國際有限公司', NULL, '04-22599000', NULL,
    '台中市市政北一路12號', '407.0', '台中市市政北一路12號', '台中市市政北一路12號',
    '28142487', 'B2B', '立朝國際有限公司', '31', '宅配', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20056', '新竹市新科非營利幼兒園(委託社團法人新竹市教保人員協會辦理)', NULL, '03-5770092#206', NULL,
    '新竹市東區光復路一段89巷88號', '300.0', '新竹市東區光復路一段89巷88號', '新竹市東區光復路一段89巷88號',
    '41186992', 'B2B', '新竹市新科非營利幼兒園(委託社團法人新竹市教保人員協會辦理)', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20063', '好水田有限公司', NULL, '02-23115988', NULL,
    '台北市萬華區內江街72號', '108.0', '台北市萬華區內江街72號', '台北市萬華區內江街72號',
    '25114108', 'B2B', '好水田有限公司', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20081', '無', NULL, '02-28351690', NULL,
    '台北市士林區士東路100號(士東市場104號攤位)', '111.0', '台北市士林區士東路100號(士東市場104號攤位)', '台北市士林區士東路100號(士東市場104號攤位)',
    '無', 'B2B', '無', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20083', '麥子有機食材共購中心', NULL, '02-22199083', NULL,
    '新北市新店區中央路133巷16號', '231.0', '新北市新店區中央路133巷16號', '新北市新店區中央路133巷16號',
    NULL, 'B2B', '麥子有機食材共購中心', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20084', '無', NULL, '03-3607861', NULL,
    '桃園市國際路一段1125號1樓', '330.0', '桃園市國際路一段1125號1樓', '無',
    NULL, 'B2B', '無', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20092', '好好鮮生股份有限公司', NULL, '02-82282221', NULL,
    '新北市中和區立德街7巷16號3樓', '235.0', '新北市中和區立德街7巷16號3樓', '新北市中和區立德街7巷16號3樓',
    '24757595', 'B2B', '好好鮮生股份有限公司', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20093', '商田實業有限公司', NULL, '02-2243-6790#35', NULL,
    '新北市中和區橋和路120號3樓', NULL, '新北市中和區橋和路120號2樓-6 (倉庫)', '新北市中和區橋和路120號3樓 採購林小姐收',
    '22746756', 'None', '商田實業有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20094', '新竹市私立夏哲森幼兒園', NULL, '03-5783937', NULL,
    '新竹市東區光復路一段647號', NULL, '新竹市東區光復路一段647號', '新竹市東區光復路一段647號',
    '85372282', 'B2B', '新竹市私立夏哲森幼兒園', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20095', '對味瑄廚有限公司', NULL, NULL, NULL,
    '台北中山區市民大道三段一號', NULL, '台北中山區市民大道三段一號', '台北中山區市民大道三段一號',
    '83467559', 'B2B', '對味瑄廚有限公司', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20096', '奧秘生活館', NULL, '2557-9653', NULL,
    NULL, NULL, '台北市大安區泰順街46號', NULL,
    '25579653', 'None', '奧秘生活館', '1', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20097', '台灣萊雅CPD事業部', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '台灣萊雅CPD事業部', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20098', '丹肉舖勤邦生活有限公司', NULL, NULL, NULL,
    '台北市松山區吉仁里延吉街7-2號', NULL, '台北市松山區吉仁里延吉街7-2號', '台北市松山區吉仁里延吉街7-2號',
    '85127423', 'B2B', '丹肉舖勤邦生活有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20099', '舊事書坊', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '舊事書坊', '31', NULL, NULL,
    category_consignment, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20105', '呷米友善環境有限公司', NULL, '02-23319662', NULL,
    '100台北市中正區衡陽路9號', '100.0', '100台北市中正區衡陽路9號', '100台北市中正區衡陽路9號',
    '54366194', 'B2B', '呷米友善環境有限公司', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20115', '善園生態科技有限公司', NULL, '02-27185757', NULL,
    '台北市松山區敦化北路167號1樓', '105.0', '台北市松山區敦化北路167號1樓', '台北市松山區敦化北路167號1樓',
    '43806913', 'B2B', '善園生態科技有限公司', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20116', '無', NULL, '02-86668855', NULL,
    '新北市新店區安康路二段107巷9號', '231.0', '新北市新店區安康路二段107巷9號', '無',
    '無', 'B2B', '無', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20119', '無', NULL, '02-85092779', NULL,
    '台北市中山區北安路621巷6弄21號', '104.0', '台北市中山區北安路621巷6弄21號', '無',
    '無', 'B2B', '無', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20123', '知識人脈整合行銷有限公司', NULL, '02-22005210', NULL,
    '新北市新店區安祥路123號1樓', '231.0', '新北市新店區安祥路123號1樓', '新北市新店區安祥路123號1樓',
    '53534519', 'B2B', '知識人脈整合行銷有限公司', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20125', '三商行股份有限公司', NULL, '02-25031111#6103', NULL,
    '台北市大安區安和路一段115號', '106.0', '台北市大安區安和路一段115號', '台北市大安區安和路一段115號',
    '54397181', 'None', '三商行股份有限公司', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20126', '好食好食企業社', NULL, '03-3240488', NULL,
    '桃園市蘆竹區長興路3段219巷66號', '330.0', '桃園市蘆竹區長興路3段219巷66號', '無',
    '48154904', 'B2B', '好食好食企業社', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20129', 'Me棗居', NULL, '(02)23017165 轉306', NULL,
    NULL, NULL, '苗栗縣公館鄉石墻村13鄰268-1號', NULL,
    NULL, 'B2C', 'Me棗居', '31', '宅配', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20132', '青滷', NULL, '0966-075573', NULL,
    '台北市中正區晉江街101號', NULL, '台北市中正區晉江街101號', '台北市中正區晉江街101號',
    NULL, 'B2C', '青滷', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20136', '悠活水產(股)公司', NULL, '0227480600', NULL,
    '105台北市南京東路五段202號14樓-4', '105.0', '台北市南京東路五段202號14樓-4', '105台北市南京東路五段202號14樓-4',
    '53079384', 'B2B', '悠活水產(股)公司', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20137', NULL, NULL, '0932-394981', NULL,
    NULL, NULL, '106台北市大安區忠孝東路4段248號', NULL,
    NULL, 'B2B', NULL, '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20138', '原農坊', NULL, '02-89641318', NULL,
    '新北市板橋區縣民大道2段22號B1(原住民商場)', NULL, '新北市板橋區縣民大道2段22號B1(原住民商場)', NULL,
    NULL, 'B2C', '原農坊', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20139', '全聯', NULL, '02-25328000#1032', NULL,
    '100台北市中山區敬業四路33號', NULL, '新北市新店區寶中路95號', '100台北市中山區敬業四路33號',
    NULL, 'B2B', '全聯', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20140', '台灣常溫(股)公司景美門市', NULL, '02-27051878 29533665', NULL,
    '屏東市工業三路18號', NULL, '台北市文山區景華里景文街13-2號', '106台北市大安區信義路4段235號10樓之2',
    '42543688', 'None', '台灣常溫(股)公司景美門市', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20141', '我得國際事業有限公司', NULL, '03-2727996', NULL,
    '桃園市楊梅區高獅路822巷5號', NULL, '桃園市楊梅區高獅路822巷5號', '新北市板橋區漢生東路268號8樓',
    '66562635', 'None', '我得國際事業有限公司', '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20142', NULL, NULL, NULL, NULL,
    NULL, NULL, '台北市大安區忠孝東路四段216巷27弄16號', NULL,
    NULL, 'None', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20143', '善園市集', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'None', '善園市集', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20144', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20145', '彎腰市集', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'None', '彎腰市集', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20146', NULL, NULL, '988808808', NULL,
    '新北市板橋區漢生東路268號8樓', NULL, '新北市板橋區漢生東路268號8樓', NULL,
    NULL, 'None', NULL, '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20147', '沐暘生機食材有限公司', NULL, '（07）350-1267', NULL,
    '高雄市三民區河堤路518號', NULL, '高雄市三民區河堤路518號', NULL,
    '54829028', 'B2B', '沐暘生機食材有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20148', '活動市集', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '活動市集', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20149', '合樸市集', NULL, NULL, NULL,
    NULL, NULL, '台中市西屯區環中路二段1036巷68號', NULL,
    NULL, 'B2B', '合樸市集', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '201491', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20150', '惠及民生市集小舖', NULL, '02-8787-8033', NULL,
    '台北市松山區富錦街485號1樓', NULL, '台北市松山區富錦街485號1樓', '台北市松山區富錦街485號1樓',
    NULL, 'B2B', '惠及民生市集小舖', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20151', '上下游文化工場有限公司', NULL, '(04)2372-7187', NULL,
    '台中市西區大忠南街55號三樓之一', NULL, '台中市西區大忠南街55號三樓之一', '台中市西區大忠南街55號三樓之一',
    '80575956', 'B2B', '上下游文化工場有限公司', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20152', '社團法人新竹市教 保人員協會附設新北市私立新莊聯合幼兒園', NULL, '285218242', NULL,
    '新莊區中平路439號', NULL, '新莊區中平路439號', '新莊區中平路439號',
    '29352003', 'B2B', '社團法人新竹市教 保人員協會附設新北市私立新莊聯合幼兒園', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20162', '十分安心農園', NULL, '02-26813560', NULL,
    '樹林區日新街74號', NULL, '樹林區日新街74號', '樹林區日新街74號',
    NULL, 'B2B', '十分安心農園', '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20163', '新竹市福林非營利幼兒園(委託社團法人新竹市教保人員協會辦理）', NULL, '03 542 0026', NULL,
    '新竹市士林北路36號', NULL, '新竹市士林北路36號', '新竹市士林北路36號',
    '82207824', 'B2B', '新竹市福林非營利幼兒園(委託社團法人新竹市教保人員協會辦理）', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20164', NULL, NULL, '02-27196678*3841', NULL,
    NULL, NULL, '台北市敦化北路122號14樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20165', '新竹林務局', NULL, NULL, NULL,
    '新竹市北區中山路2號', '300.0', '新竹市北區中山路2號', '新竹市北區中山路2號',
    NULL, 'B2B', '新竹林務局', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20166', '謝書瑾', NULL, '62748653', NULL,
    NULL, NULL, '701台南市東區林森路二段192巷22號', NULL,
    NULL, 'B2B', '謝書瑾', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20167', NULL, NULL, '02-8797-4679', NULL,
    NULL, NULL, '台北市內湖區江南街71巷16弄32號(瑞光路和瑞湖街口公園旁)', NULL,
    NULL, 'None', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20168', '天糧國際貿易股份有限公司', NULL, '（02）26523461', NULL,
    '台北市中山區新生北路一段54號一樓', NULL, '桃園市大園區航翔路107號(倉辦大樓遠雄10號倉庫)', '台北市中山區新生北路一段54號一樓',
    '82953238', 'B2B', '天糧國際貿易股份有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20169', '青禾', NULL, '492996432', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'None', '青禾', '10', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20170', '亞馬遜環球行銷股份有限公司', NULL, NULL, NULL,
    '台中市太平區福興街12號', NULL, NULL, NULL,
    '12819189', 'B2B', '亞馬遜環球行銷股份有限公司', '10', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20171', NULL, NULL, NULL, NULL,
    NULL, NULL, '新北市新店區湖子內路100號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20172', '農農小舍', NULL, '910675081', NULL,
    '台北市大同區太原路197號', NULL, '台北市大同區太原路197號', '台北市大同區太原路197號',
    NULL, 'None', '農農小舍', '5', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20173', '歐簿客科技股份有限公司', NULL, '02-77276533', NULL,
    '231 新北市新店區北新路三段213號3樓', NULL, '231 新北市新店區北新路三段213號3樓', '231 新北市新店區北新路三段213號3樓',
    '53092632', 'B2B', '歐簿客科技股份有限公司', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20174', NULL, NULL, '926808249', NULL,
    NULL, NULL, '台北市文山區汀州路四段93號2樓', '台北市文山區汀州路四段93號2樓',
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20201', '育誠蛋品有限公司', NULL, '04-2291-3573', NULL,
    '台中市北區漢陽街59號', NULL, '台中市北區漢陽街59號', NULL,
    '16889381', 'B2B', '育誠蛋品有限公司', '31', '宅配', 'www.ycegg.com.tw/',
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20202', '青青好食商行', NULL, NULL, NULL,
    '臺中市南屯區向上南路一段167之3', NULL, '臺中市南屯區向上南路一段167之3', '臺中市南屯區向上南路一段167之3',
    '87262120', 'B2B', '青青好食商行', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20203', '125蔬果秀', NULL, '0932041801', NULL,
    '士東市場125攤', NULL, '士東市場125攤', '士東市場125攤',
    NULL, 'B2B', '125蔬果秀', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20204', '傅婷', NULL, '0937504683', NULL,
    '台中市北區漢陽街59號', NULL, '台中市北區漢陽街59號', '台中市北區漢陽街59號',
    NULL, 'B2B', '傅婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20205', NULL, NULL, '034518008', NULL,
    '桃園市中壢區內定二十街158巷30號', NULL, '桃園市中壢區內定二十街158巷30號', '桃園市中壢區內定二十街158巷30號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20206', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20207', 'Lima商城', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', 'Lima商城', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '20208', '中衛發展中心', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '中衛發展中心', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '240125', '林妤儂', NULL, '0909-044162', NULL,
    NULL, NULL, '臺中市大里區樹王路439巷7號', NULL,
    NULL, 'B2B', '林妤儂', '31', '貨運', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '30335', '原夢觀光農園民宿', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    '81518011', 'B2B', '原夢觀光農園民宿', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '38021', '方玫文', NULL, '38612331', NULL,
    '花蓮縣秀林鄉秀林村9鄰秀林路6-1號', NULL, '花蓮縣秀林鄉秀林村9鄰秀林路6-1號', '花蓮縣秀林鄉秀林村9鄰秀林路6-1號',
    NULL, 'B2B', '方玫文', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '4046050', NULL, NULL, '0986715109', NULL,
    NULL, NULL, '新北市新莊區榮華路一段60號10樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '5511112111221111', '劉靜宜', NULL, NULL, NULL,
    NULL, '236.0', '新北市延吉街253巷48號7樓', NULL,
    NULL, 'B2B', '劉靜宜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'B0000001', '台中市微笑黎明有機農夫協會', NULL, NULL, NULL,
    '臺中市南屯區博愛街97號', NULL, '臺中市南屯區博愛街97號', '臺中市南屯區博愛街97號',
    '82377025', 'B2B', '台中市微笑黎明有機農夫協會', '31', '物流', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'LINE@1', '王文玄', NULL, NULL, NULL,
    '臺中市,北屯區 南興路1110號8-3', NULL, '臺中市,北屯區 南興路1110號8-3', '臺中市,北屯區 南興路1110號8-3',
    NULL, 'B2B', '王文玄', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'N01', '中和自營門市', NULL, NULL, NULL,
    '新北市中和區連城路523巷7弄4號', NULL, '新北市中和區連城路523巷7弄4號', '新北市中和區連城路523巷7弄4號',
    NULL, 'B2B', '中和自營門市', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P000023', '李重義', NULL, '938196726', NULL,
    '桃園市龜山區宏德新村2號', NULL, '台中市沙鹿區英才路13號', '桃園市龜山區宏德新村2號',
    NULL, 'B2B', '李重義', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P00004', NULL, NULL, NULL, NULL,
    NULL, NULL, '244新北市林口區麗園一街一號10樓之四', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P00005', NULL, NULL, NULL, NULL,
    NULL, NULL, '408台中市南屯區黎明路二段425號13樓之3', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P00009', '陳勝祈', NULL, NULL, NULL,
    NULL, NULL, '台北市文山區景華街49巷1號(景美長老教會)', NULL,
    NULL, 'B2B', '陳勝祈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P01', '埔里門市', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '埔里門市', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'P10914', '賴芸閑', NULL, NULL, NULL,
    NULL, NULL, '苗栗縣泰安鄉梅園村1鄰27號', NULL,
    NULL, 'B2B', '賴芸閑', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W000001', '五方食藏生活文化股份有限公司', NULL, '02-2395-9388', NULL,
    '台北市大安區青田街6巷15號', NULL, NULL, NULL,
    '24558435', 'B2B', '五方食藏生活文化股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W000101', NULL, NULL, '423722336', NULL,
    NULL, NULL, '403臺中市西區華美街51巷18號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W000102', NULL, NULL, '935193930', NULL,
    NULL, NULL, '248新北市五股區中興路一段128巷17號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W000103', '黃品榕', NULL, '0932197575', NULL,
    NULL, '112.0', '台北市北投區中和街390巷8號2樓', NULL,
    NULL, 'B2B', '黃品榕', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W000104', NULL, NULL, '0926168125', NULL,
    '臺中市崇德1路77號', NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001', '林依蓉', NULL, '0905358556', NULL,
    '雲林縣北港鎮公園路155號2樓', '651.0', '雲林縣北港鎮公園路155號2樓', '雲林縣北港鎮公園路155號2樓',
    NULL, 'B2B', '林依蓉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001000', '劉宥津', NULL, '921742668', NULL,
    '352苗栗縣三灣鄉大坪村南坪角1號', NULL, '352苗栗縣三灣鄉大坪村南坪角1號', '352苗栗縣三灣鄉大坪村南坪角1號',
    NULL, 'B2B', '劉宥津', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100010', '黃予妡', NULL, '0978886270', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '黃予妡', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100011', '許婷瑄', NULL, '0919946892', NULL,
    '新北市中和區中正路65巷1弄10號2樓', '235.0', '新北市中和區中正路65巷1弄10號2樓', NULL,
    NULL, 'B2B', '許婷瑄', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100012', '蔡祐慈', NULL, '0916968237', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '蔡祐慈', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100013', '徐新嵐', NULL, '0973123802', NULL,
    '臺北市中正區廣州街2號5樓', NULL, '臺北市中正區廣州街2號5樓', '臺北市中正區廣州街2號5樓',
    NULL, 'B2B', '徐新嵐', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100016', '朱懷平', NULL, '0921992350', NULL,
    '新北市板橋區合宜路1號5樓之1 A6東D', NULL, '新北市板橋區合宜路1號5樓之1 A6東D', '新北市板橋區合宜路1號5樓之1 A6東D',
    NULL, 'B2B', '朱懷平', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100017', '胡承芳', NULL, '0937828252', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '胡承芳', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100018', '高恩欣', NULL, '0918674933', NULL,
    '新北市土城區中央路１段143巷5號', '236.0', '新北市土城區中央路１段143巷5號', NULL,
    NULL, 'B2B', '高恩欣', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100019', '劉岡靈', NULL, '0920555110', NULL,
    NULL, NULL, '新北市板橋區三民路１段189號9F', NULL,
    NULL, 'B2B', '劉岡靈', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010002', NULL, NULL, '0939052558', NULL,
    NULL, NULL, '連城路523巷4號', NULL,
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100020', NULL, NULL, '0226530169', NULL,
    '臺北市南港區研究院路２段180巷3號3樓', '115.0', '臺北市南港區研究院路２段180巷3號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00100023', '陳柏伸', NULL, '0988-112250', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '陳柏伸', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010003', NULL, NULL, '0922762715', NULL,
    '臺北市中山區長安東路１段23號3樓之2', '104.0', '臺北市中山區長安東路１段23號3樓之2', NULL,
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010004', '胡玫瑰', NULL, NULL, NULL,
    '臺中市西區公益路363號9樓之2', '403.0', '臺中市西區公益路363號9樓之2', NULL,
    NULL, 'B2B', '胡玫瑰', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010006', '曾惠娟', NULL, '0926858130', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '曾惠娟', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001001', '梁雅婷', NULL, '910863101', NULL,
    '545南投縣埔里鎮中正四路6號', NULL, '545南投縣埔里鎮中正四路6號', '545南投縣埔里鎮中正四路6號',
    NULL, 'B2B', '梁雅婷', '31', '自取', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010010', NULL, NULL, '911918941', NULL,
    '116臺北市文山區木柵路一段59巷20號11樓', NULL, '116臺北市文山區木柵路一段59巷20號11樓', '116臺北市文山區木柵路一段59巷20號11樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001002', '陳禮貞', NULL, '0958585394', NULL,
    '臺北市大安區羅斯福路２段101巷21號1樓', '106.0', '臺北市大安區羅斯福路２段101巷21號1樓', '臺北市大安區羅斯福路２段101巷21號1樓',
    NULL, 'B2B', '陳禮貞', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001003', '許惠媚', NULL, NULL, NULL,
    '臺北市大同區民生西路300號1樓', NULL, '臺北市大同區民生西路300號1樓', '臺北市大同區民生西路300號1樓',
    NULL, 'B2B', '許惠媚', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0010041', '許家楹', NULL, NULL, NULL,
    '臺北市大同區民生西路300-1號', NULL, '臺北市大同區民生西路300-1號', '臺北市大同區民生西路300-1號',
    NULL, 'B2B', '許家楹', '31', NULL, NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001005', '楊君祐', NULL, '975362061', NULL,
    NULL, NULL, '新北市中和區連城路569巷9弄11號7樓', NULL,
    NULL, 'B2B', '楊君祐', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001006', '江敏男', NULL, '936999016', NULL,
    '臺北市大安區安和路一段109巷8號5樓', NULL, '臺北市大安區安和路一段109巷8號5樓', '臺北市大安區安和路一段109巷8號5樓',
    NULL, 'B2B', '江敏男', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001007', '葉宛鑫', NULL, '932865506', NULL,
    '新北市三重區自強路三段87巷7號3樓', NULL, '新北市三重區自強路三段87巷7號3樓', '新北市三重區自強路三段87巷7號3樓',
    NULL, 'B2B', '葉宛鑫', '31', '物流', NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001008', '戴序娟', NULL, '916846032', NULL,
    '臺北市南港區忠孝東路六段110巷20號3樓', NULL, '臺北市南港區忠孝東路六段110巷20號3樓', '臺北市南港區忠孝東路六段110巷20號3樓',
    NULL, 'B2B', '戴序娟', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001009', NULL, NULL, '939603842', NULL,
    '112臺北市北投區立農街2段273巷3弄10號2樓', NULL, '112臺北市北投區立農街2段273巷3弄10號2樓', '112臺北市北投區立農街2段273巷3弄10號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001010', '財團法人資訊工業策進會', NULL, '026631-1046', NULL,
    '台北市106敦化南路二段216號22樓', NULL, '台北市106敦化南路二段216號22樓', '台北市106敦化南路二段216號22樓',
    '05076416', 'B2B', '財團法人資訊工業策進會', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001011', NULL, NULL, '0977-175202', NULL,
    NULL, NULL, '704臺南市北區公園路591之46號8樓之二', '704臺南市北區公園路591之46號8樓之二',
    NULL, 'B2B', NULL, '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001012', '台灣好農科技股份有限公司', NULL, '(02)8780-3000', NULL,
    '台北市信義區信義路四段456號11樓之1', NULL, NULL, '台北市信義區信義路四段456號11樓之1',
    '53733720', 'B2B', '台灣好農科技股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001013', '呈育整合行銷有限公司', NULL, '0987-210238', NULL,
    '台中市西區向上北路129號', '404.0', '台中市西區向上北路129號', '台中市西區向上北路129號',
    '53157775', 'B2B', '呈育整合行銷有限公司', '31', '物流', NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001014', '木子農場-李碧慧', NULL, '0936-425750', NULL,
    '南投縣埔里鎮南村路11號', NULL, '南投縣埔里鎮南村路11號', '南投縣埔里鎮南村路11號',
    NULL, 'B2B', '木子農場-李碧慧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001015', '鍾桂珊', NULL, '0970-180330', NULL,
    NULL, NULL, '105臺北市松山區北寧路40號5樓', NULL,
    NULL, 'B2B', '鍾桂珊', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001025', '張奇峰', NULL, '049-232-5189', NULL,
    NULL, NULL, '540南投縣南投市向上路249號', '540南投縣南投市向上路249號',
    NULL, 'B2B', '張奇峰', '31', '郵寄', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00103', '黃鈺琁', NULL, '912502899', NULL,
    NULL, NULL, '234新北市永和區秀朗路二段137號4樓', NULL,
    NULL, 'B2B', '黃鈺琁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00108', '林怡岑', NULL, '933392710', NULL,
    NULL, '803.0', '803高雄市鹽埕區安石街22號', NULL,
    NULL, 'B2B', '林怡岑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001100', '潘婉綺', NULL, NULL, NULL,
    '南投縣埔里鎮', NULL, '南投縣埔里鎮', '南投縣埔里鎮',
    NULL, 'B2B', '潘婉綺', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W001101', '李冠樺', NULL, NULL, NULL,
    NULL, NULL, '112臺北市北投區行義路140巷5號4樓(天母之春社區)', '112臺北市北投區行義路140巷5號4樓(天母之春社區)',
    NULL, 'B2B', '李冠樺', '31', '物流', NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00111', '郭怡良', NULL, '926260610', NULL,
    '台北市文山區興隆路二段153巷四弄三號二樓', NULL, '台北市文山區興隆路二段153巷四弄三號二樓', '台北市文山區興隆路二段153巷四弄三號二樓',
    NULL, 'B2B', '郭怡良', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00112', '社團法人台灣有機食農遊藝教育推廣協會', NULL, '02-26218555#2601', NULL,
    NULL, NULL, '新北市淡水區中正路１段2號', '台北市木柵路二段109巷27弄2號5樓',
    '48813527', 'B2B', '社團法人台灣有機食農遊藝教育推廣協會', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00162', '黃中敏', NULL, '02-23962855', NULL,
    NULL, NULL, '106臺北市大安區永康街23巷45弄6號4樓', '106臺北市大安區永康街23巷45弄6號4樓',
    NULL, 'B2B', '黃中敏', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00166', '吳欣怡', NULL, '900405074', NULL,
    NULL, NULL, '新北市永和區民樂街60巷10號1樓', '新北市永和區民樂街60巷10號1樓',
    NULL, 'B2B', '吳欣怡', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00168', '楊能凱', NULL, '0921-854815', NULL,
    NULL, '962.0', '962台東縣長濱鄉寧埔村堺橋1號', '962台東縣長濱鄉寧埔村堺橋1號',
    NULL, 'B2B', '楊能凱', '31', '自取', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00169', '鄭光洲', NULL, '988206062', NULL,
    NULL, NULL, '220新北市板橋區南雅南路二段120之21號9樓', '220新北市板橋區南雅南路二段120之21號9樓',
    NULL, 'B2B', '鄭光洲', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00187', '李亭萱', NULL, '912132188', NULL,
    NULL, NULL, '265宜蘭縣羅東鎮南昌東街35-2號3樓', '265宜蘭縣羅東鎮南昌東街35-2號3樓',
    NULL, 'B2B', '李亭萱', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00192', '洪智眉', NULL, '922378857', NULL,
    NULL, NULL, '413臺中市霧峰區五福西路304號', '413臺中市霧峰區五福西路304號',
    NULL, 'B2B', '洪智眉', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00193', '陳昭安', NULL, '910221022', NULL,
    NULL, NULL, '新北市土城區永豐路270巷2-1號', '新北市土城區永豐路270巷2-1號',
    NULL, 'B2B', '陳昭安', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00194', '張金滿', NULL, '03-2805078', NULL,
    NULL, NULL, '320桃園市中壢區九和一街68號12樓之二', '320桃園市中壢區九和一街68號12樓之二',
    NULL, 'B2B', '張金滿', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00195', '劉永貴', NULL, '932932365', NULL,
    NULL, NULL, '320桃園市320桃園市中壢區仁慈路90巷8號', '320桃園市320桃園市中壢區仁慈路90巷8號',
    NULL, 'B2B', '劉永貴', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00196', '林采霓', NULL, '952662716', NULL,
    NULL, NULL, '臺中市413臺中市霧峰區復興路2段126巷10號', '臺中市413臺中市霧峰區復興路2段126巷10號',
    NULL, 'B2B', '林采霓', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00197', '林信孜', NULL, '915516529', NULL,
    NULL, NULL, '108臺北市萬華區昆明街46號608室', '108臺北市萬華區昆明街46號608室',
    NULL, 'B2B', '林信孜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00199', '田麗萍', NULL, '977705291', NULL,
    NULL, NULL, '116臺北市文山區興隆路2段203巷2弄10號4樓', '116臺北市文山區興隆路2段203巷2弄10號4樓',
    NULL, 'B2B', '田麗萍', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00209', '陳信銨', NULL, '03-5584538', NULL,
    NULL, NULL, '302新竹縣竹北市縣政九路135巷32號5樓', '302新竹縣竹北市縣政九路135巷32號5樓',
    NULL, 'B2B', '陳信銨', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00215', '張友瑄', NULL, '975220386', NULL,
    NULL, NULL, '406臺中市北屯區昌平路二段3-9號', '406臺中市北屯區昌平路二段3-9號',
    NULL, 'B2B', '張友瑄', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00216', '潘阿港', NULL, '928492925', NULL,
    NULL, NULL, '220新北市板橋區民族路224號', '220新北市板橋區民族路224號',
    NULL, 'B2B', '潘阿港', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00217', '林婉婷', NULL, '911785579', NULL,
    NULL, NULL, '243新北市泰山區仁義路135號4F', '243新北市泰山區仁義路135號4F',
    NULL, 'B2B', '林婉婷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00218', '浦念瑜', NULL, '975957851', NULL,
    NULL, NULL, '新北市淡水區中正東路二段79號二樓', '新北市淡水區中正東路二段79號二樓',
    NULL, 'B2B', '浦念瑜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00219', '黎曉錚', NULL, '910918118', NULL,
    NULL, NULL, '106臺北市大安區嘉興街323巷2弄1號2樓', '106臺北市大安區嘉興街323巷2弄1號2樓',
    NULL, 'B2B', '黎曉錚', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00220', '柯柔因', NULL, '908775503', NULL,
    NULL, NULL, '241新北市三重區長生街32號1樓', '241新北市三重區長生街32號1樓',
    NULL, 'B2B', '柯柔因', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00221', '林泱希', NULL, '972917231', NULL,
    NULL, NULL, '238新北市樹林區中山路二段151巷6弄7號1樓', '238新北市樹林區中山路二段151巷6弄7號1樓',
    NULL, 'B2B', '林泱希', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00222', '胡青香', NULL, '963123304', NULL,
    NULL, NULL, '411臺中市太平區大源六街26巷7號', '411臺中市太平區大源六街26巷7號',
    NULL, 'B2B', '胡青香', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00223', '蔡乙瑄', NULL, '911440700', NULL,
    NULL, NULL, '406臺中市北屯區陳平路11巷17號1樓', '406臺中市北屯區陳平路11巷17號1樓',
    NULL, 'B2B', '蔡乙瑄', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00224', '張泰迪', NULL, '912608777', NULL,
    NULL, NULL, '269宜蘭縣冬山鄉寶慶路168巷11號', '269宜蘭縣冬山鄉寶慶路168巷11號',
    NULL, 'B2B', '張泰迪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00225', '廖珮妤', NULL, '963416398', NULL,
    NULL, NULL, '106臺北市大安區建國南路一段291巷28號6樓', '106臺北市大安區建國南路一段291巷28號6樓',
    NULL, 'B2B', '廖珮妤', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00226', '莊斐雅', NULL, '953450639', NULL,
    NULL, NULL, '820高雄市岡山區文興路6號', '820高雄市岡山區文興路6號',
    NULL, 'B2B', '莊斐雅', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00227', '顏貝紋', NULL, '908177315', NULL,
    NULL, NULL, '241新北市三重區三和路四段237號8樓之6', '241新北市三重區三和路四段237號8樓之6',
    NULL, 'B2B', '顏貝紋', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00228', '周銘賢', NULL, '939020196', NULL,
    NULL, NULL, '基隆市七堵區泰和街81號2樓', '基隆市七堵區泰和街81號2樓',
    NULL, 'B2B', '周銘賢', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00229', '黃怡鈞', NULL, '919192628', NULL,
    NULL, NULL, '333桃園市龜山區國園一街14號', '333桃園市龜山區國園一街14號',
    NULL, 'B2B', '黃怡鈞', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00230', '林靜如', NULL, '933168533', NULL,
    NULL, NULL, '300新竹市東區公道五路2段295號5樓', '300新竹市東區公道五路2段295號5樓',
    NULL, 'B2B', '林靜如', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00231', '許翔裕', NULL, '905299125', NULL,
    NULL, NULL, '545南投縣埔里鎮中心路21-5號', '545南投縣埔里鎮中心路21-5號',
    NULL, 'B2B', '許翔裕', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00232', '羅莉芬', NULL, '930968902', NULL,
    NULL, NULL, '108臺北市萬華區昆明街189號12樓之3', '108臺北市萬華區昆明街189號12樓之3',
    NULL, 'B2B', '羅莉芬', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00233', '陳玟婷', NULL, '915590353', NULL,
    NULL, NULL, '新北市板橋區民族路168號B508', '新北市板橋區民族路168號B508',
    NULL, 'B2B', '陳玟婷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00234', '金其琪', NULL, '905930496', NULL,
    NULL, NULL, '115臺北市南港區玉成街181巷24號5樓', '115臺北市南港區玉成街181巷24號5樓',
    NULL, 'B2B', '金其琪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00235', '李小姐', NULL, '921810868', NULL,
    NULL, NULL, '235新北市中和區水源路127巷2弄12之4號', '235新北市中和區水源路127巷2弄12之4號',
    NULL, 'B2B', '李小姐', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00236', '郭芸寧', NULL, '963135892', NULL,
    NULL, NULL, '924屏東縣崁頂鄉興農路2-1號', '924屏東縣崁頂鄉興農路2-1號',
    NULL, 'B2B', '郭芸寧', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00237', '唐瑋聰', NULL, '955014156', NULL,
    NULL, NULL, '408臺中市大墩六街234巷1-1號', '408臺中市大墩六街234巷1-1號',
    NULL, 'B2B', '唐瑋聰', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00238', '楊之穎', NULL, '975158069', NULL,
    NULL, NULL, '103臺北市大同區歸綏街142號6樓', '103臺北市大同區歸綏街142號6樓',
    NULL, 'B2B', '楊之穎', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00239', '陳梓東', NULL, '970265989', NULL,
    NULL, NULL, '242新北市新莊區中誠街108號3樓', '242新北市新莊區中誠街108號3樓',
    NULL, 'B2B', '陳梓東', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00240', '黃靖雯', NULL, '986728909', NULL,
    NULL, NULL, '913屏東縣萬丹鄉興全村興化部路271號', '913屏東縣萬丹鄉興全村興化部路271號',
    NULL, 'B2B', '黃靖雯', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00241', '陳秀美', NULL, '935069361', NULL,
    NULL, NULL, '新北市淡水區中山北路二段189巷15弄20號12F', '新北市淡水區中山北路二段189巷15弄20號12F',
    NULL, 'B2B', '陳秀美', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00242', '吳孟璞', NULL, '930734657', NULL,
    NULL, NULL, '203基隆市中山區華興街53巷9號8樓之7', '203基隆市中山區華興街53巷9號8樓之7',
    NULL, 'B2B', '吳孟璞', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00243', '賴筱桐', NULL, '939039663', NULL,
    NULL, NULL, '235新北市中和區民德路160號11樓', '235新北市中和區民德路160號11樓',
    NULL, 'B2B', '賴筱桐', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00244', '吳芳蘭', NULL, '911011918', NULL,
    NULL, NULL, '235新北市中和區民安街42巷5號7樓之2', '235新北市中和區民安街42巷5號7樓之2',
    NULL, 'B2B', '吳芳蘭', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00245', '闕旭玫', NULL, '955678866', NULL,
    NULL, NULL, '244新北市林口區文化二路一段116號4F', '244新北市林口區文化二路一段116號4F',
    NULL, 'B2B', '闕旭玫', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00246', '李昊宇', NULL, '960580764', NULL,
    NULL, NULL, '337桃園市大園區 高鐵南路一段 50號9樓之7', '337桃園市大園區 高鐵南路一段 50號9樓之7',
    NULL, 'B2B', '李昊宇', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00247', '陳佩君', NULL, '917294194', NULL,
    NULL, NULL, '220新北市板橋區中山路二段206巷85弄12號3樓', '220新北市板橋區中山路二段206巷85弄12號3樓',
    NULL, 'B2B', '陳佩君', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00248', '洪凱風', NULL, '02-28756155', NULL,
    NULL, NULL, '111臺北市士林區忠誠路二段88號11樓', '111臺北市士林區忠誠路二段88號11樓',
    NULL, 'B2B', '洪凱風', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00249', '楊惠寶', NULL, '928580446', NULL,
    NULL, NULL, '361苗栗縣造橋鄉錦水村11鄰267號', '361苗栗縣造橋鄉錦水村11鄰267號',
    NULL, 'B2B', '楊惠寶', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00250', '施孝竺', NULL, '976695371', NULL,
    NULL, NULL, '台中市西屯區福順路333號6F-12', '台中市西屯區福順路333號6F-12',
    NULL, 'B2B', '施孝竺', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00251', '王季庭', NULL, '936245909', NULL,
    NULL, NULL, '200基隆市仁愛區仁二路119-4號3樓', '200基隆市仁愛區仁二路119-4號3樓',
    NULL, 'B2B', '王季庭', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00252', '陳怡儒', NULL, '909771368', NULL,
    NULL, NULL, '231新北市新店區安康路三段359巷10弄8號', '231新北市新店區安康路三段359巷10弄8號',
    NULL, 'B2B', '陳怡儒', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00253', '陳孟雪', NULL, '921806586', NULL,
    NULL, NULL, '235新北市中和區明禮街39號7樓之2', '235新北市中和區明禮街39號7樓之2',
    NULL, 'B2B', '陳孟雪', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00254', 'Vilian', NULL, '921998235', NULL,
    NULL, NULL, '973花蓮縣吉安鄉明仁三街228巷3弄19號', '973花蓮縣吉安鄉明仁三街228巷3弄19號',
    NULL, 'B2B', 'Vilian', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00255', '周海晴', NULL, '933654687', NULL,
    NULL, NULL, '303新竹縣湖口鄉民生街393號', '303新竹縣湖口鄉民生街393號',
    NULL, 'B2B', '周海晴', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00256', '吳佳朕', NULL, '02-27637797', NULL,
    NULL, NULL, '110臺北市信義區忠孝東路四段五五三巷四六弄七號三樓', '110臺北市信義區忠孝東路四段五五三巷四六弄七號三樓',
    NULL, 'B2B', '吳佳朕', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00257', '謝佩儒', NULL, '953576810', NULL,
    NULL, NULL, '235新北市中和區安樂路253號8樓', '235新北市中和區安樂路253號8樓',
    NULL, 'B2B', '謝佩儒', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00258', '林芷卉', NULL, '920076325', NULL,
    NULL, NULL, '236新北市土城區中央路一段211巷4號3樓', '236新北市土城區中央路一段211巷4號3樓',
    NULL, 'B2B', '林芷卉', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00259', '陳玉茹', NULL, '955851135', NULL,
    NULL, NULL, '231新北市新店區中央一街20-1號4樓', '231新北市新店區中央一街20-1號4樓',
    NULL, 'B2B', '陳玉茹', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00260', '林冠廷', NULL, '928109689', NULL,
    NULL, NULL, '221新北市汐止區長江街238號8樓之二', '221新北市汐止區長江街238號8樓之二',
    NULL, 'B2B', '林冠廷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00261', '許靖儀', NULL, '953233311', NULL,
    NULL, NULL, '114臺北市內湖區康寧路三段75巷273號', '114臺北市內湖區康寧路三段75巷273號',
    NULL, 'B2B', '許靖儀', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00262', '李玉芳', NULL, '921840768', NULL,
    NULL, NULL, '235新北市中和區忠孝街124巷3號10樓-1', '235新北市中和區忠孝街124巷3號10樓-1',
    NULL, 'B2B', '李玉芳', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00263', '蔣采珊', NULL, '986856175', NULL,
    NULL, NULL, '251新北市淡水區251新北市淡水區新春街85巷25弄63號', '251新北市淡水區251新北市淡水區新春街85巷25弄63號',
    NULL, 'B2B', '蔣采珊', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00264', '曾琬婷', NULL, '912477166', NULL,
    NULL, NULL, '235新北市中和區員山路111號9樓', '235新北市中和區員山路111號9樓',
    NULL, 'B2B', '曾琬婷', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00265', '林文吉', NULL, '935547024', NULL,
    NULL, NULL, '220新北市板橋區三民路二段204 之20號5樓', '220新北市板橋區三民路二段204 之20號5樓',
    NULL, 'B2B', '林文吉', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00266', '孫鳳瑜', NULL, '933066580', NULL,
    NULL, NULL, '108臺北市萬華區國興路15號9樓之一', '108臺北市萬華區國興路15號9樓之一',
    NULL, 'B2B', '孫鳳瑜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00267', '郭于瑄', NULL, '939185311', NULL,
    NULL, NULL, '111臺北市士林區承德路五段6號4樓', '111臺北市士林區承德路五段6號4樓',
    NULL, 'B2B', '郭于瑄', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00268', '黃郁珺', NULL, '935520891', NULL,
    NULL, NULL, '234新北市永和區中正路507號11樓', '234新北市永和區中正路507號11樓',
    NULL, 'B2B', '黃郁珺', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00269', '林欣漢', NULL, '910932647', NULL,
    NULL, NULL, '基隆市七堵區百六街83巷27號1樓', '基隆市七堵區百六街83巷27號1樓',
    NULL, 'B2B', '林欣漢', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00270', '簡禎儀', NULL, '912026586', NULL,
    NULL, NULL, '242新北市新莊區中華路二段264號13樓', '242新北市新莊區中華路二段264號13樓',
    NULL, 'B2B', '簡禎儀', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00271', '羅令婕', NULL, NULL, NULL,
    '900屏東縣屏東市忠孝路66號', NULL, '900屏東縣屏東市忠孝路66號', '900屏東縣屏東市忠孝路66號',
    NULL, 'B2B', '羅令婕', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00272', '張麗玉', NULL, NULL, NULL,
    '251新北市淡水區北新路141巷52-1號8Ｆ', NULL, '251新北市淡水區北新路141巷52-1號8Ｆ', '251新北市淡水區北新路141巷52-1號8Ｆ',
    NULL, 'B2B', '張麗玉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00273', NULL, NULL, NULL, NULL,
    '220新北市板橋區中正路340號10樓之3', NULL, '220新北市板橋區中正路340號10樓之3', '220新北市板橋區中正路340號10樓之3',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00274', '林延紅', NULL, NULL, NULL,
    '220新北市板橋區和平路安樂巷34號11樓', NULL, '220新北市板橋區和平路安樂巷34號11樓', '220新北市板橋區和平路安樂巷34號11樓',
    NULL, 'B2B', '林延紅', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00275', '李雅文', NULL, NULL, NULL,
    '204基隆市安樂區基金一路112巷110弄18-2號12樓', NULL, '204基隆市安樂區基金一路112巷110弄18-2號12樓', '204基隆市安樂區基金一路112巷110弄18-2號12樓',
    NULL, 'B2B', '李雅文', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00276', '羅玄微', NULL, '933517296', NULL,
    NULL, NULL, '112臺北市北投區致遠一路二段35巷1號5樓', NULL,
    NULL, 'B2B', '羅玄微', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00277', NULL, NULL, NULL, NULL,
    '320桃園市中壢區公園一街92號', NULL, '320桃園市中壢區公園一街92號', '320桃園市中壢區公園一街92號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00278', NULL, NULL, NULL, NULL,
    '406臺中市北屯區崇德十路二段72號', NULL, '406臺中市北屯區崇德十路二段72號', '406臺中市北屯區崇德十路二段72號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00279', NULL, NULL, NULL, NULL,
    '247新北市蘆洲區水湳街42號13樓', NULL, '247新北市蘆洲區水湳街42號13樓', '247新北市蘆洲區水湳街42號13樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00280', '陳凌薇', NULL, NULL, NULL,
    '221新北市汐止區221新北市汐止區仁愛路151巷26號6樓', NULL, '221新北市汐止區221新北市汐止區仁愛路151巷26號6樓', '221新北市汐止區221新北市汐止區仁愛路151巷26號6樓',
    NULL, 'B2B', '陳凌薇', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00281', NULL, NULL, NULL, NULL,
    '114臺北市內湖區內湖路三段60巷48弄2號4樓', NULL, '114臺北市內湖區內湖路三段60巷48弄2號4樓', '114臺北市內湖區內湖路三段60巷48弄2號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00282', '武慧敏', NULL, NULL, NULL,
    '116臺北市文山區秀明路2段167號4樓', NULL, '116臺北市文山區秀明路2段167號4樓', '116臺北市文山區秀明路2段167號4樓',
    NULL, 'B2B', '武慧敏', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00283', '潘國如', NULL, NULL, NULL,
    '231新北市新店區中興路一段203號4樓', NULL, '231新北市新店區中興路一段203號4樓', '231新北市新店區中興路一段203號4樓',
    NULL, 'B2B', '潘國如', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00284', NULL, NULL, NULL, NULL,
    '116臺北市文山區光輝路112巷5弄2號3樓', NULL, '116臺北市文山區光輝路112巷5弄2號3樓', '116臺北市文山區光輝路112巷5弄2號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00285', '趙德俊', NULL, NULL, NULL,
    '234新北市永和區成功路2段229號13樓', NULL, '234新北市永和區成功路2段229號13樓', '234新北市永和區成功路2段229號13樓',
    NULL, 'B2B', '趙德俊', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00286', '張文綺', NULL, NULL, NULL,
    '701臺南市東區東寧路201巷134號', NULL, '701臺南市東區東寧路201巷134號', '701臺南市東區東寧路201巷134號',
    NULL, 'B2B', '張文綺', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00287', NULL, NULL, NULL, NULL,
    '108臺北市萬華區長泰街308巷4號4樓', NULL, '108臺北市萬華區長泰街308巷4號4樓', '108臺北市萬華區長泰街308巷4號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00288', NULL, NULL, NULL, NULL,
    '116臺北市文山區福興路106巷28弄1號13樓', NULL, '116臺北市文山區福興路106巷28弄1號13樓', '116臺北市文山區福興路106巷28弄1號13樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00289', NULL, NULL, NULL, NULL,
    '220新北市板橋區華東街268號3樓', NULL, '220新北市板橋區華東街268號3樓', '220新北市板橋區華東街268號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00290', '山富國際旅行社股份有限公司', NULL, NULL, NULL,
    '台北市南京東路二段85號4樓', NULL, '台北市南京東路二段85號4樓', '台北市南京東路二段85號4樓',
    '22888987', 'B2B', '山富國際旅行社股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00291', '林郁凡', NULL, '919112151', NULL,
    NULL, NULL, '臺北市大安區富陽街180巷1弄4號4樓', NULL,
    NULL, 'B2B', '林郁凡', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00292', '彭舒瑜', NULL, '937012532', NULL,
    NULL, NULL, '新北市板橋區龍泉街90巷1號5樓之2', NULL,
    NULL, 'B2B', '彭舒瑜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00293', NULL, NULL, '935639623', NULL,
    NULL, NULL, '231新北市新店區中央三街123號9樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00294', '劉倚甄', NULL, '937751768', NULL,
    NULL, '231.0', '新北市新店區中正路489-2號6F-3', NULL,
    NULL, 'B2B', '劉倚甄', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00295', '林錦櫻', NULL, '919331103', NULL,
    NULL, '231.0', '新北市新店區中央八街84號', NULL,
    NULL, 'B2B', '林錦櫻', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00296', '邱惠敏', NULL, '952921115', NULL,
    NULL, '231.0', '新北市新店區中央三街121巷11號25樓', NULL,
    NULL, 'B2B', '邱惠敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00297', '王品璇', NULL, '936251207', NULL,
    NULL, '231.0', '新北市新店區北新路2段97巷10弄21號6F', NULL,
    NULL, 'B2B', '王品璇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00298', '王雪娟', NULL, '933164003', NULL,
    NULL, '231.0', '新北市新店區中央三街30之1號', NULL,
    NULL, 'B2B', '王雪娟', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00299', NULL, NULL, '958475070', NULL,
    NULL, '116.0', '台北市文山區興隆路三段225巷23之6號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00300', '孫萱', NULL, '935021285', NULL,
    NULL, '231.0', '新北市新店區新店後街63號3樓', NULL,
    NULL, 'B2B', '孫萱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00301', NULL, NULL, '932502330', NULL,
    NULL, '106.0', '台北市大安區信義路二段118號7-2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00302', '張瑞寧', NULL, '919383181', NULL,
    NULL, '231.0', '新北市新店區中央路129-1號10樓', NULL,
    NULL, 'B2B', '張瑞寧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00303', NULL, NULL, '933760879', NULL,
    NULL, '231.0', '新北市新店區建國路247號14樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00304', NULL, NULL, '939692663', NULL,
    NULL, '231.0', '新北市新店區國校路42巷1號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00305', NULL, NULL, '935085240', NULL,
    NULL, '231.0', '新北市新店區中央一街14-1號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00306', NULL, NULL, '937630501', NULL,
    NULL, '235.0', '新北市中和區水源路127巷3弄5號6號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00307', NULL, NULL, NULL, NULL,
    NULL, '108.0', '台北市萬華區中華路一段186號15樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00308', '李欣儒', NULL, '958773397', NULL,
    NULL, '242.0', '新北市新莊區新泰路502巷54號2樓', NULL,
    NULL, 'B2B', '李欣儒', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00309', NULL, NULL, NULL, NULL,
    NULL, '235.0', '新北市中和區中山路二段313巷33弄12號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00310', NULL, NULL, '919500595', NULL,
    NULL, '231.0', '新北市新店區二十張路33巷27號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00311', NULL, NULL, NULL, NULL,
    NULL, '333.0', '桃園市龜山區龍江街2巷3號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00312', NULL, NULL, '921156776', NULL,
    NULL, '236.0', '新北市土城區廣明街60號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00313', NULL, NULL, NULL, NULL,
    NULL, '235.0', '新北市中和區圓通路198巷30號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00314', NULL, NULL, NULL, NULL,
    NULL, '103.0', '台北市大同區保安街72巷3號6F-5', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00315', NULL, NULL, '910506473', NULL,
    NULL, '432.0', '台中市大肚區王福街678巷17號', '台中市大肚區王福街678巷17號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00316', NULL, NULL, '922582075', NULL,
    NULL, '220.0', '新北市板橋區南雅東路29巷3弄12號1樓', '新北市板橋區南雅東路29巷3弄12號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00317', NULL, NULL, '921260078', NULL,
    NULL, '807.0', '807高雄市三民區黃興路50巷1號6樓之3', '807高雄市三民區黃興路50巷1號6樓之3',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00318', NULL, NULL, '922761720', NULL,
    NULL, NULL, '臺中市龍井區新興路59巷30號3樓之3', '臺中市龍井區新興路59巷30號3樓之3',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00319', NULL, NULL, '912630728', NULL,
    NULL, '406.0', '406臺中市北屯區軍和街511號3樓', '406臺中市北屯區軍和街511號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00320', '朱宥丞', NULL, '939743917', NULL,
    NULL, '406.0', '406臺中市北屯區軍福十九路16號6樓之2', '406臺中市北屯區軍福十九路16號6樓之2',
    NULL, 'B2B', '朱宥丞', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00321', '程曼婷', NULL, '989668633', NULL,
    NULL, '110.0', '110臺北市信義區吳興街361巷5號5樓', '110臺北市信義區吳興街361巷5號5樓',
    NULL, 'B2B', '程曼婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00322', '葉茂榮', NULL, '930926048', NULL,
    NULL, NULL, '新北市永和區民生路46巷16號3樓', '新北市永和區民生路46巷16號3樓',
    NULL, 'B2B', '葉茂榮', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00323', '郭縈絨', NULL, '912828809', NULL,
    NULL, '220.0', '220新北市板橋區雨農路24號10樓', '220新北市板橋區雨農路24號10樓',
    NULL, 'B2B', '郭縈絨', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00324', '全達工業股份有限公司', NULL, NULL, NULL,
    '236新北市土城區復興街17號', NULL, '236新北市土城區復興街17號', '236新北市土城區復興街17號',
    '22413075', 'B2B', '全達工業股份有限公司', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00325', '周渝婷', NULL, '919672215', NULL,
    NULL, '105.0', '105臺北市松山區南京東路五段250箱18弄18號3樓', '105臺北市松山區南京東路五段250箱18弄18號3樓',
    NULL, 'B2B', '周渝婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00326', '洪一萍', NULL, '937936018', NULL,
    NULL, '202.0', '220新北市板橋區漢生東路276號17樓', '220新北市板橋區漢生東路276號17樓',
    NULL, 'B2B', '洪一萍', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00327', '林榕瑄', NULL, '981020442', NULL,
    NULL, '251.0', '251新北市淡水區新市一路一段192號9樓', '251新北市淡水區新市一路一段192號9樓',
    NULL, 'B2B', '林榕瑄', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00328', '林毓霜', NULL, '928130532', NULL,
    NULL, '235.0', '235新北市中和區連城路446號4樓', '235新北市中和區連城路446號4樓',
    NULL, 'B2B', '林毓霜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00329', '林淑美', NULL, '937112760', NULL,
    NULL, '325.0', '325桃園市龍潭區双連街110巷28號', '325桃園市龍潭區双連街110巷28號',
    NULL, 'B2B', '林淑美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00330', '潘恩郁', NULL, '953983357', NULL,
    NULL, '302.0', '302新竹縣竹北市光明六路東二段246號9F-2', '302新竹縣竹北市光明六路東二段246號9F-2',
    NULL, 'B2B', '潘恩郁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00331', NULL, NULL, '928115680', NULL,
    NULL, '220.0', '220新北市板橋區民生路三段159號2樓', '220新北市板橋區民生路三段159號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00332', '卓莉雯', NULL, '922882072', NULL,
    NULL, '302.0', '302新竹縣竹北市竹北市成功11街132號6樓', '302新竹縣竹北市竹北市成功11街132號6樓',
    NULL, 'B2B', '卓莉雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00333', '林明正', NULL, '922029405', NULL,
    NULL, '235.0', '235新北市中和區安平路75號14F-3', '235新北市中和區安平路75號14F-3',
    NULL, 'B2B', '林明正', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00334', '林芮緁', NULL, '953126232', NULL,
    NULL, '234.0', '234新北市永和區安樂路194巷16弄2號1樓', '234新北市永和區安樂路194巷16弄2號1樓',
    NULL, 'B2B', '林芮緁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00335', '黃鈺雯', NULL, '939799321', NULL,
    NULL, '220.0', '220新北市板橋區民享街65巷5-7號3樓', '220新北市板橋區民享街65巷5-7號3樓',
    NULL, 'B2B', '黃鈺雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00336', '彭佳玲', NULL, '931177837', NULL,
    NULL, NULL, '新北市五股區成泰路一段189巷18-3號17樓', '新北市五股區成泰路一段189巷18-3號17樓',
    NULL, 'B2B', '彭佳玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00337', '陳俐君', NULL, '928894786', NULL,
    NULL, '104.0', '104臺北市中山區龍江路387巷23號2樓', '104臺北市中山區龍江路387巷23號2樓',
    NULL, 'B2B', '陳俐君', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00338', '邱于禎', NULL, '988517633', NULL,
    NULL, '404.0', '404臺中市北區育德路88號九樓之二', '404臺中市北區育德路88號九樓之二',
    NULL, 'B2B', '邱于禎', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00339', NULL, NULL, '988182569', NULL,
    NULL, '900.0', '900屏東縣屏東市民教路119號5樓之3', '900屏東縣屏東市民教路119號5樓之3',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00340', '黃淑媛', NULL, '932495217', NULL,
    NULL, '330.0', '330桃園市桃園區中平路107號18樓', '330桃園市桃園區中平路107號18樓',
    NULL, 'B2B', '黃淑媛', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00341', '蘇郁芬', NULL, '975691011', NULL,
    NULL, NULL, '235新北市中和區興南路一段73巷5號1樓', '235新北市中和區興南路一段73巷5號1樓',
    NULL, 'B2B', '蘇郁芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00342', '羅益忠', NULL, NULL, NULL,
    NULL, NULL, '806高雄市前鎮區崗山中街101巷13號', '806高雄市前鎮區崗山中街101巷13號',
    NULL, 'B2B', '羅益忠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00343', '張凱評', NULL, '975517882', NULL,
    NULL, '220.0', '220新北市板橋區五權街35巷4號3樓', '220新北市板橋區五權街35巷4號3樓',
    NULL, 'B2B', '張凱評', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00344', '曾方怡', NULL, '920519394', NULL,
    NULL, '221.0', '221新北市汐止區福德一路159巷15號7樓', '221新北市汐止區福德一路159巷15號7樓',
    NULL, 'B2B', '曾方怡', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00345', '蔡素惠', NULL, '971836337', NULL,
    NULL, '813.0', '813高雄市左營區重化街126號3F之1', '813高雄市左營區重化街126號3F之1',
    NULL, 'B2B', '蔡素惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00346', '陳芸汶', NULL, '922722521', NULL,
    NULL, '520.0', '520彰化縣田中鎮中南路三段380號', '520彰化縣田中鎮中南路三段380號',
    NULL, 'B2B', '陳芸汶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00347', NULL, NULL, '975638515', NULL,
    NULL, '110.0', '110臺北市信義區忠孝東路五段45號11樓', '110臺北市信義區忠孝東路五段45號11樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00348', '劉沛含', NULL, '936212681', NULL,
    NULL, '104.0', '104臺北市中山區龍江路37巷11號4樓', '104臺北市中山區龍江路37巷11號4樓',
    NULL, 'B2B', '劉沛含', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00349', '林詩俐', NULL, '988916144', NULL,
    NULL, '115.0', '115臺北市南港區南港路二段38巷16號2樓', '115臺北市南港區南港路二段38巷16號2樓',
    NULL, 'B2B', '林詩俐', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00350', '童裕雯', NULL, '917779670', NULL,
    NULL, '110.0', '110臺北市信義區吳興街600巷56-3號7樓', '110臺北市信義區吳興街600巷56-3號7樓',
    NULL, 'B2B', '童裕雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00351', '洪子閑', NULL, '978286315', NULL,
    NULL, '238.0', '238新北市樹林區啟智街100-2號4樓', '238新北市樹林區啟智街100-2號4樓',
    NULL, 'B2B', '洪子閑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00352', '黃郁惠', NULL, '911015709', NULL,
    NULL, '241.0', '241新北市三重區環河南路19號17樓(管理室代收)', '241新北市三重區環河南路19號17樓(管理室代收)',
    NULL, 'B2B', '黃郁惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00353', NULL, NULL, '912416200', NULL,
    NULL, '204.0', '204基隆市安樂區基金一路135巷21弄54號4樓', '204基隆市安樂區基金一路135巷21弄54號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00354', NULL, NULL, '961191219', NULL,
    NULL, '220.0', '220新北市板橋區莒光路133巷6號2樓', '220新北市板橋區莒光路133巷6號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00355', '王靜嫺', NULL, '920061036', NULL,
    NULL, '807.0', '807高雄市三民區更新街70號', '807高雄市三民區更新街70號',
    NULL, 'B2B', '王靜嫺', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00356', '曾彥如', NULL, '920002950', NULL,
    NULL, '100.0', '100臺北市中正區師大路170號7樓之', '100臺北市中正區師大路170號7樓之',
    NULL, 'B2B', '曾彥如', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00357', '陳祐萱', NULL, '953705999', NULL,
    NULL, '900.0', '900屏東縣屏東市民學路東段27號', '900屏東縣屏東市民學路東段27號',
    NULL, 'B2B', '陳祐萱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00358', '張靜雯', NULL, '919177725', NULL,
    NULL, '722.0', '722臺南市佳里區佳安東路12號8樓1', '722臺南市佳里區佳安東路12號8樓1',
    NULL, 'B2B', '張靜雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00359', '呂月菁', NULL, '968137928', NULL,
    NULL, '251.0', '251新北市淡水區自強路387-1號', '251新北市淡水區自強路387-1號',
    NULL, 'B2B', '呂月菁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00360', '王儷蓉', NULL, '972797292', NULL,
    NULL, '234.0', '234新北市永和區保平路268巷20號3樓', '234新北市永和區保平路268巷20號3樓',
    NULL, 'B2B', '王儷蓉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00361', '王美惠', NULL, '952011006', NULL,
    NULL, '235.0', '235新北市中和區安平路156巷7號2樓', '235新北市中和區安平路156巷7號2樓',
    NULL, 'B2B', '王美惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00362', '陳又甄', NULL, '981529629', NULL,
    NULL, NULL, '235新北市中和區中山路3段136巷101號6樓', '235新北市中和區中山路3段136巷101號6樓',
    NULL, 'B2B', '陳又甄', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00363', '張佑寧', NULL, '932183783', NULL,
    NULL, NULL, '106臺北市大安區和平東路3段246號3樓', '106臺北市大安區和平東路3段246號3樓',
    NULL, 'B2B', '張佑寧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00364', '黃鈺惠', NULL, '933761233', NULL,
    NULL, '220.0', '220新北市板橋區民生路一段97號8樓', '220新北市板橋區民生路一段97號8樓',
    NULL, 'B2B', '黃鈺惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00365', '陳太龍', NULL, '918592506', NULL,
    NULL, NULL, '242新北市瓊林路9號7樓之2', '242新北市瓊林路9號7樓之2',
    NULL, 'B2B', '陳太龍', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00366', '林雅萩', NULL, '939549527', NULL,
    NULL, '234.0', '234新北市永和區仁愛路104巷7弄48號1樓', '234新北市永和區仁愛路104巷7弄48號1樓',
    NULL, 'B2B', '林雅萩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00367', 'Carol', NULL, '932205068', NULL,
    NULL, '103.0', '103臺北市大同區萬全街1號9F-1', '103臺北市大同區萬全街1號9F-1',
    NULL, 'B2B', 'Carol', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00368', '林嘉馨', NULL, '919176660', NULL,
    NULL, '234.0', '234新北市永和區中正路465巷17弄3號12樓', '234新北市永和區中正路465巷17弄3號12樓',
    NULL, 'B2B', '林嘉馨', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00369', '林承濬', NULL, '928244877', NULL,
    NULL, '231.0', '231新北市新店區北宜路一段121-6號8F', '231新北市新店區北宜路一段121-6號8F',
    NULL, 'B2B', '林承濬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00370', '莊復貴', NULL, '988288855', NULL,
    NULL, NULL, '235新北市中和區國光街56號6樓', '235新北市中和區國光街56號6樓',
    NULL, 'B2B', '莊復貴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00371', '彭惠美', NULL, '911831350', NULL,
    NULL, '220.0', '220新北市板橋區金門街379巷8號', '220新北市板橋區金門街379巷8號',
    NULL, 'B2B', '彭惠美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00372', '賴佳嫺', NULL, '924003529', NULL,
    NULL, '104.0', '104臺北市中山區台北市中山區敬業一路139號3樓-6', '104臺北市中山區台北市中山區敬業一路139號3樓-6',
    NULL, 'B2B', '賴佳嫺', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00373', '鄭毓璇', NULL, '920774983', NULL,
    NULL, '239.0', '239新北市鶯歌區鶯桃路365巷1弄3號', '239新北市鶯歌區鶯桃路365巷1弄3號',
    NULL, 'B2B', '鄭毓璇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00374', '李美齡', NULL, '963382598', NULL,
    NULL, NULL, '新北市板橋區漢生東路270-1號6樓', '新北市板橋區漢生東路270-1號6樓',
    NULL, 'B2B', '李美齡', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00375', '王穩婷', NULL, '953352518', NULL,
    NULL, NULL, '新北市蘆洲區重陽街80號5樓', '新北市蘆洲區重陽街80號5樓',
    NULL, 'B2B', '王穩婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00376', '游家盈', NULL, '926192793', NULL,
    NULL, NULL, '220新北市板橋區合宜一路71號11樓之1', '220新北市板橋區合宜一路71號11樓之1',
    NULL, 'B2B', '游家盈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00377', '李慧瑩', NULL, '935222155', NULL,
    NULL, '110.0', '110臺北市信義區信義路五段150巷22弄7號3樓', '110臺北市信義區信義路五段150巷22弄7號3樓',
    NULL, 'B2B', '李慧瑩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00378', '鄧安美', NULL, '921422235', NULL,
    NULL, '220.0', '220新北市板橋區板橋區中山路一段293-4號2-1樓', '220新北市板橋區板橋區中山路一段293-4號2-1樓',
    NULL, 'B2B', '鄧安美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00379', '林先生', NULL, '956565618', NULL,
    NULL, '247.0', '247新北市蘆洲區三民路503-1號4樓', '247新北市蘆洲區三民路503-1號4樓',
    NULL, 'B2B', '林先生', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00380', '陳碧瑤', NULL, '911507137', NULL,
    NULL, NULL, '247新北市蘆洲區民族路343號12樓', '247新北市蘆洲區民族路343號12樓',
    NULL, 'B2B', '陳碧瑤', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00381', '黃芷芸', NULL, '920680929', NULL,
    NULL, '247.0', '247新北市蘆洲區民權路106巷5弄14號5樓', '247新北市蘆洲區民權路106巷5弄14號5樓',
    NULL, 'B2B', '黃芷芸', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00382', '蕭玉晨', NULL, '910775797', NULL,
    NULL, '505.0', '505彰化縣鹿港鎮海埔里海埔巷106號', '505彰化縣鹿港鎮海埔里海埔巷106號',
    NULL, 'B2B', '蕭玉晨', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00383', '蔡宜芳', NULL, '937530455', NULL,
    NULL, '236.0', '236新北市土城區學府路一段256巷4弄14號3樓', '236新北市土城區學府路一段256巷4弄14號3樓',
    NULL, 'B2B', '蔡宜芳', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00384', '王訢', NULL, '935972945', NULL,
    NULL, NULL, '222新北市深坑區北深路3段240之3號6樓', '222新北市深坑區北深路3段240之3號6樓',
    NULL, 'B2B', '王訢', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00385', '胡培斌', NULL, '989555953', NULL,
    NULL, '220.0', '220新北市板橋區光武街四巷14-3號4樓', '220新北市板橋區光武街四巷14-3號4樓',
    NULL, 'B2B', '胡培斌', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00386', '林虹均', NULL, '939432502', NULL,
    NULL, '241.0', '241新北市三重區三和路三段151巷32號2樓', '241新北市三重區三和路三段151巷32號2樓',
    NULL, 'B2B', '林虹均', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00387', '蔡翠蓉', NULL, '911022906', NULL,
    NULL, '220.0', '220新北市板橋區中山路2段66號', '220新北市板橋區中山路2段66號',
    NULL, 'B2B', '蔡翠蓉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00388', '張佳詩', NULL, '937801638', NULL,
    NULL, NULL, '407臺中市西屯區大墩十九街40號11F-2', '407臺中市西屯區大墩十九街40號11F-2',
    NULL, 'B2B', '張佳詩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00389', '洪哲英', NULL, '930765475', NULL,
    NULL, NULL, '236新北市土城區清水路72巷1號2樓', '236新北市土城區清水路72巷1號2樓',
    NULL, 'B2B', '洪哲英', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00390', '許巧芸', NULL, '986143488', NULL,
    NULL, '247.0', '247新北市蘆洲區水湳街391號16樓', '247新北市蘆洲區水湳街391號16樓',
    NULL, 'B2B', '許巧芸', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00391', '鄭家涵', NULL, '932755705', NULL,
    NULL, NULL, '241新北市三重區長安街100-2號3樓', '241新北市三重區長安街100-2號3樓',
    NULL, 'B2B', '鄭家涵', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00392', '周宜貞', NULL, '920468051', NULL,
    NULL, '242.0', '242新北市新莊區中正路340巷9號4樓', '242新北市新莊區中正路340巷9號4樓',
    NULL, 'B2B', '周宜貞', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00393', '盧惠文', NULL, '963097044', NULL,
    NULL, '242.0', '242新北市新莊區新莊路649巷26弄8號3樓', '242新北市新莊區新莊路649巷26弄8號3樓',
    NULL, 'B2B', '盧惠文', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00394', '何曼菁', NULL, '968628788', NULL,
    NULL, NULL, '235新北市中和區永和路16號10樓之1', '235新北市中和區永和路16號10樓之1',
    NULL, 'B2B', '何曼菁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00395', '范秋萍', NULL, '916072033', NULL,
    NULL, '333.0', '333桃園市龜山區自由街10巷5-3號4樓', '333桃園市龜山區自由街10巷5-3號4樓',
    NULL, 'B2B', '范秋萍', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00396', '葉文慈', NULL, '970573116', NULL,
    NULL, '241.0', '241新北市三重區三和路三段125巷3號1樓', '241新北市三重區三和路三段125巷3號1樓',
    NULL, 'B2B', '葉文慈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00397', '陳玟蔆', NULL, '918093462', NULL,
    NULL, NULL, '235新北市中和區安邦街83號3樓', '235新北市中和區安邦街83號3樓',
    NULL, 'B2B', '陳玟蔆', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00398', '江芸瑄', NULL, '931205871', NULL,
    NULL, '104.0', '104臺北市中山區敬業二路69巷8號5樓之4', '104臺北市中山區敬業二路69巷8號5樓之4',
    NULL, 'B2B', '江芸瑄', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00399', '林妍孜', NULL, '986979706', NULL,
    NULL, NULL, '115臺北市南港區東新街118巷17號4樓', '115臺北市南港區東新街118巷17號4樓',
    NULL, 'B2B', '林妍孜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00400', '黃詩雅', NULL, '905018855', NULL,
    NULL, NULL, '220新北市南雅南路二段144巷68-1號8樓', '220新北市南雅南路二段144巷68-1號8樓',
    NULL, 'B2B', '黃詩雅', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00401', '李和惠', NULL, '910079094', NULL,
    NULL, NULL, '108臺北市萬華區長泰街59巷21號4樓', '108臺北市萬華區長泰街59巷21號4樓',
    NULL, 'B2B', '李和惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00402', '顏芝萍', NULL, '938170283', NULL,
    NULL, '242.0', '242新北市新莊區立信三街25-3號5樓', '242新北市新莊區立信三街25-3號5樓',
    NULL, 'B2B', '顏芝萍', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00403', '張貴芬', NULL, '972121190', NULL,
    NULL, '220.0', '220新北市重慶路88巷6號1樓', '220新北市重慶路88巷6號1樓',
    NULL, 'B2B', '張貴芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00404', '陳怡珊', NULL, '918613947', NULL,
    NULL, NULL, '300新竹市東區竹村三路34號1樓', '300新竹市東區竹村三路34號1樓',
    NULL, 'B2B', '陳怡珊', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00405', '中毓元', NULL, '933856083', NULL,
    NULL, '235.0', '235新北市中和區景平路290號17樓', '235新北市中和區景平路290號17樓',
    NULL, 'B2B', '中毓元', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00406', '詹欣樺', NULL, '912709372', NULL,
    NULL, '243.0', '243新北市泰山區明志路三段341巷1弄11號3樓', '243新北市泰山區明志路三段341巷1弄11號3樓',
    NULL, 'B2B', '詹欣樺', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00407', '黃凱鈴', NULL, '939584266', NULL,
    NULL, '116.0', '116臺北市文山區興隆路四段145巷25號9樓之一', '116臺北市文山區興隆路四段145巷25號9樓之一',
    NULL, 'B2B', '黃凱鈴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00408', '賴武呈', NULL, '921864684', NULL,
    NULL, NULL, '241新北市三重區集美街207巷10弄2號4樓', '241新北市三重區集美街207巷10弄2號4樓',
    NULL, 'B2B', '賴武呈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00409', '張郁婕', NULL, '916877545', NULL,
    NULL, NULL, '251新北市淡水區沙崙路一段126巷89號15樓,', '251新北市淡水區沙崙路一段126巷89號15樓,',
    NULL, 'B2B', '張郁婕', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00410', '陳昭君', NULL, '937759193', NULL,
    NULL, NULL, '802高雄市苓雅區四維二路二號', '802高雄市苓雅區四維二路二號',
    NULL, 'B2B', '陳昭君', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00411', '李亞蓓', NULL, '981342308', NULL,
    NULL, NULL, '239新北市鶯歌區光明街88號3樓', '239新北市鶯歌區光明街88號3樓',
    NULL, 'B2B', '李亞蓓', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00412', '林書葦', NULL, '973530230', NULL,
    NULL, '500.0', '500彰化縣彰化市彰化縣秀水鄉下崙村民生街193巷96號66分', '500彰化縣彰化市彰化縣秀水鄉下崙村民生街193巷96號66分',
    NULL, 'B2B', '林書葦', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00413', '林梅寶', NULL, '937961299', NULL,
    NULL, NULL, '242新北市新莊區新泰路42號13樓之3', '242新北市新莊區新泰路42號13樓之3',
    NULL, 'B2B', '林梅寶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00414', '陳婉茹', NULL, '929569069', NULL,
    NULL, NULL, '235新北市中和區民德路388號2樓', '235新北市中和區民德路388號2樓',
    NULL, 'B2B', '陳婉茹', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00415', NULL, NULL, '928276006', NULL,
    NULL, '114.0', '114臺北市內湖區民權東路六段191巷145號', '114臺北市內湖區民權東路六段191巷145號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00416', '鄭貝芬', NULL, '938494886', NULL,
    NULL, '106.0', '106臺北市大安區安和路一段135巷16號三樓', '106臺北市大安區安和路一段135巷16號三樓',
    NULL, 'B2B', '鄭貝芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00417', '鄒翔婷', NULL, '972256829', NULL,
    NULL, NULL, '540南投縣南投市草屯鎮新庒里芬草路二段423號四樓之六', '540南投縣南投市草屯鎮新庒里芬草路二段423號四樓之六',
    NULL, 'B2B', '鄒翔婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00418', '賴芊吟', NULL, '952191602', NULL,
    NULL, '234.0', '234新北市永和區永和路一段65巷5-1號3樓', '234新北市永和區永和路一段65巷5-1號3樓',
    NULL, 'B2B', '賴芊吟', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00419', '許珊瑜', NULL, '920094579', NULL,
    NULL, NULL, '221新北市汐止區新興路112號12樓', '221新北市汐止區新興路112號12樓',
    NULL, 'B2B', '許珊瑜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00420', '何秀玲', NULL, '928522762', NULL,
    NULL, NULL, '235新北市中和區南華路18號9樓之5', '235新北市中和區南華路18號9樓之5',
    NULL, 'B2B', '何秀玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00421', '吳蕓燕', NULL, '932198612', NULL,
    NULL, NULL, '105臺北市松山區八德路4段91巷3弄4號3樓', '105臺北市松山區八德路4段91巷3弄4號3樓',
    NULL, 'B2B', '吳蕓燕', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00422', '吳騏', NULL, '928302205', NULL,
    NULL, NULL, '802高雄市河南路225號', '802高雄市河南路225號',
    NULL, 'B2B', '吳騏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00423', '劉冠妤', NULL, '958041223', NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '劉冠妤', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00424', '鄭宏麒', NULL, '931174415', NULL,
    NULL, '235.0', '235新北市中和區中正路1220巷6號', '235新北市中和區中正路1220巷6號',
    NULL, 'B2B', '鄭宏麒', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00425', NULL, NULL, '911070986', NULL,
    NULL, NULL, '432臺中市大肚區沙田路三段35巷16號', '432臺中市大肚區沙田路三段35巷16號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00426', '許婉儀', NULL, '975730220', NULL,
    NULL, NULL, '320桃園市中壢區大仁五街51號五樓', '320桃園市中壢區大仁五街51號五樓',
    NULL, 'B2B', '許婉儀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00427', NULL, NULL, '911060310', NULL,
    NULL, NULL, '106臺北市大安區安和路一段78巷31號3樓(電鈴壞了要打電話', '106臺北市大安區安和路一段78巷31號3樓(電鈴壞了要打電話',
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00428', '劉黃瑞貞', NULL, '912882783', NULL,
    NULL, NULL, '236新北市土城區裕生路84巷3號1樓', '236新北市土城區裕生路84巷3號1樓',
    NULL, 'B2B', '劉黃瑞貞', '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00429', '羅意瑜', NULL, '988754981', NULL,
    NULL, NULL, '434臺中市龍井區臺灣大道五段153號', '434臺中市龍井區臺灣大道五段153號',
    NULL, 'B2B', '羅意瑜', '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00430', '呂雅琳', NULL, '911231343', NULL,
    NULL, NULL, '236新北市土城區學府路一段115巷32號13樓', '236新北市土城區學府路一段115巷32號13樓',
    NULL, 'B2B', '呂雅琳', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00431', '林先娜', NULL, '937889727', NULL,
    NULL, NULL, '235新北市中和區德光路15巷5號4樓', '235新北市中和區德光路15巷5號4樓',
    NULL, 'B2B', '林先娜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00432', '蔡玉惠', NULL, '933752242', NULL,
    NULL, '242.0', '242新北市新莊區中港路288巷43號2樓', '242新北市新莊區中港路288巷43號2樓',
    NULL, 'B2B', '蔡玉惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00433', '王世靜', NULL, '988601089', NULL,
    NULL, NULL, '251新北市淡水區北新路141巷60弄29號1樓', '251新北市淡水區北新路141巷60弄29號1樓',
    NULL, 'B2B', '王世靜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00434', '闕舜雯', NULL, '922961059', NULL,
    NULL, NULL, '234新北市永和區仁愛路292號9F', '234新北市永和區仁愛路292號9F',
    NULL, 'B2B', '闕舜雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00435', '吳文琪', NULL, '935588518', NULL,
    NULL, NULL, '106臺北市大安區四維路52巷27-3號4f', '106臺北市大安區四維路52巷27-3號4f',
    NULL, 'B2B', '吳文琪', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00436', '陳筱智', NULL, '919500595', NULL,
    NULL, NULL, '115臺北市南港區經貿二路157巷56號6樓', '115臺北市南港區經貿二路157巷56號6樓',
    NULL, 'B2B', '陳筱智', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00437', '趙庭裕', NULL, '982138787', NULL,
    NULL, NULL, '235新北市中和區連勝街一號9樓', '235新北市中和區連勝街一號9樓',
    NULL, 'B2B', '趙庭裕', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00438', '郭慧婷', NULL, '922765841', NULL,
    NULL, NULL, '220新北市板橋區220新北市板橋區雙十路二段87號3樓之2', '220新北市板橋區220新北市板橋區雙十路二段87號3樓之2',
    NULL, 'B2B', '郭慧婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00439', '陳韻如', NULL, '933153742', NULL,
    NULL, NULL, '106臺北市大安區敦化南路二段81巷22號2樓', '106臺北市大安區敦化南路二段81巷22號2樓',
    NULL, 'B2B', '陳韻如', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00440', '賴金端', NULL, '930055219', NULL,
    NULL, '231.0', '231新北市新店區新店區中興路三段228巷14號4樓', '231新北市新店區新店區中興路三段228巷14號4樓',
    NULL, 'B2B', '賴金端', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00441', '邱美枝', NULL, '935920186', NULL,
    NULL, '220.0', '220新北市板橋區忠孝路201巷59號3樓', '220新北市板橋區忠孝路201巷59號3樓',
    NULL, 'B2B', '邱美枝', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00442', '劉妍伶', NULL, '920801784', NULL,
    NULL, '115.0', '115臺北市南港區重陽路459號8樓', '115臺北市南港區重陽路459號8樓',
    NULL, 'B2B', '劉妍伶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00443', '黃雅暄', NULL, '952387377', NULL,
    NULL, NULL, '251新北市淡水區北新路169巷70號6樓', '251新北市淡水區北新路169巷70號6樓',
    NULL, 'B2B', '黃雅暄', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00444', '高玉芬', NULL, '921820050', NULL,
    NULL, NULL, '103臺北市大同區敦煌路195號5樓', '103臺北市大同區敦煌路195號5樓',
    NULL, 'B2B', '高玉芬', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00445', '賴又慈', NULL, '933820547', NULL,
    NULL, NULL, '701臺南市東區崇德19街59號5樓', '701臺南市東區崇德19街59號5樓',
    NULL, 'B2B', '賴又慈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00446', '鄭琬蓉', NULL, '919094810', NULL,
    NULL, NULL, '231新北市新店區花園十路一段9-501', '231新北市新店區花園十路一段9-501',
    NULL, 'B2B', '鄭琬蓉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00447', '李妍姿', NULL, '933704056', NULL,
    NULL, NULL, '220新北市板橋區民生路二段172號1F', '220新北市板橋區民生路二段172號1F',
    NULL, 'B2B', '李妍姿', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00448', '王湘佩', NULL, '928726882', NULL,
    NULL, NULL, '247新北市蘆洲區民權路82巷5弄12號4樓', '247新北市蘆洲區民權路82巷5弄12號4樓',
    NULL, 'B2B', '王湘佩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00449', '曹雅惠', NULL, '972995563', NULL,
    NULL, NULL, '330桃園市桃園區龍泉二街61-1號5樓', '330桃園市桃園區龍泉二街61-1號5樓',
    NULL, 'B2B', '曹雅惠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00450', '江思緗', NULL, '915313435', NULL,
    NULL, NULL, '710臺南市永康區中正二街96巷7號', '710臺南市永康區中正二街96巷7號',
    NULL, 'B2B', '江思緗', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00451', '龔達美', NULL, '936971555', NULL,
    NULL, NULL, '804高雄市鼓山區慶豐街94號6樓之2', '804高雄市鼓山區慶豐街94號6樓之2',
    NULL, 'B2B', '龔達美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00452', '張君瑜', NULL, '912583273', NULL,
    NULL, NULL, '238新北市樹林區大安路600號11樓', '238新北市樹林區大安路600號11樓',
    NULL, 'B2B', '張君瑜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00453', '廖云榛', NULL, '921521563', NULL,
    NULL, NULL, '350苗栗縣竹南鎮復興路360巷39弄5號', '350苗栗縣竹南鎮復興路360巷39弄5號',
    NULL, 'B2B', '廖云榛', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00454', '陳亦宣', NULL, '933883594', NULL,
    NULL, NULL, '242新北市新莊區瓊林南路118-39號', '242新北市新莊區瓊林南路118-39號',
    NULL, 'B2B', '陳亦宣', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00455', '陳芬瑜', NULL, '911768892', NULL,
    NULL, NULL, '234新北市永和區得和路319巷8號4樓', '234新北市永和區得和路319巷8號4樓',
    NULL, 'B2B', '陳芬瑜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00456', '郭泰成', NULL, '935909924', NULL,
    NULL, NULL, '242新北市新莊區新興街43巷1-3號4樓', '242新北市新莊區新興街43巷1-3號4樓',
    NULL, 'B2B', '郭泰成', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00457', '游小青', NULL, '916205177', NULL,
    NULL, NULL, '103臺北市大同區民生西路是423巷3號5樓', '103臺北市大同區民生西路是423巷3號5樓',
    NULL, 'B2B', '游小青', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00458', '蔡宜汶', NULL, '909807943', NULL,
    NULL, NULL, '333桃園市龜山區公西里文化二路18巷21弄2號1樓', '333桃園市龜山區公西里文化二路18巷21弄2號1樓',
    NULL, 'B2B', '蔡宜汶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00459', '葉子華', NULL, '912001713', NULL,
    NULL, NULL, '244新北市林口區民生路40號2樓', '244新北市林口區民生路40號2樓',
    NULL, 'B2B', '葉子華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00460', '簡琪憓', NULL, '926042785', NULL,
    NULL, NULL, '251新北市淡水區新民街19巷48號9樓', '251新北市淡水區新民街19巷48號9樓',
    NULL, 'B2B', '簡琪憓', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00461', '葉夙紋', NULL, '933808226', NULL,
    NULL, NULL, '248新北市五股區五福路116號9樓', '248新北市五股區五福路116號9樓',
    NULL, 'B2B', '葉夙紋', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00462', '林品伶', NULL, '932621403', NULL,
    NULL, NULL, '406臺中市北屯區興安路二段351巷6號', '406臺中市北屯區興安路二段351巷6號',
    NULL, 'B2B', '林品伶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00463', '莊桂蘭', NULL, '920150552', NULL,
    NULL, NULL, '234新北市永和區中正路428巷30弄62號4樓', '234新北市永和區中正路428巷30弄62號4樓',
    NULL, 'B2B', '莊桂蘭', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00464', NULL, NULL, '921299264', NULL,
    NULL, NULL, '221新北市汐止區東勢街201巷129弄58號4樓', '221新北市汐止區東勢街201巷129弄58號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00465', '吳欣樺', NULL, '933233688', NULL,
    NULL, NULL, '104臺北市中山區敬業一路128巷7號1樓', '104臺北市中山區敬業一路128巷7號1樓',
    NULL, 'B2B', '吳欣樺', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00466', '林雅雯', NULL, '923821191', NULL,
    NULL, NULL, '824高雄市燕巢區角宿路639巷39號', '824高雄市燕巢區角宿路639巷39號',
    NULL, 'B2B', '林雅雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00467', '吳曉雯', NULL, '988326945', NULL,
    NULL, NULL, '234新北市永和區文化路90巷32弄31號5樓', '234新北市永和區文化路90巷32弄31號5樓',
    NULL, 'B2B', '吳曉雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00468', '陳怡秀', NULL, '978236086', NULL,
    NULL, NULL, '407臺中市西屯區台灣大道三段699號20F-7', '407臺中市西屯區台灣大道三段699號20F-7',
    NULL, 'B2B', '陳怡秀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00469', '陳益國', NULL, '905113109', NULL,
    NULL, NULL, '244新北市林口區文化三路一段249巷32號13樓', '244新北市林口區文化三路一段249巷32號13樓',
    NULL, 'B2B', '陳益國', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00470', NULL, NULL, '909511670', NULL,
    NULL, NULL, '220新北市板橋區南雅西路一段39巷2號1樓', '220新北市板橋區南雅西路一段39巷2號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00471', '張珮茹', NULL, '922016772', NULL,
    NULL, NULL, '235新北市中和區員山路529號2樓', '235新北市中和區員山路529號2樓',
    NULL, 'B2B', '張珮茹', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00472', '陳思齊', NULL, '933280058', NULL,
    NULL, NULL, '111臺北市士林區中山北路六段277巷18弄13號3樓', '111臺北市士林區中山北路六段277巷18弄13號3樓',
    NULL, 'B2B', '陳思齊', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00473', '陳德朱', NULL, '912253168', NULL,
    NULL, NULL, '320桃園市中壢區中壢區裕民街6號2樓', '320桃園市中壢區中壢區裕民街6號2樓',
    NULL, 'B2B', '陳德朱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00474', '江筱琦', NULL, '972181315', NULL,
    NULL, NULL, '114臺北市內湖區洲子街194號5樓之一', '114臺北市內湖區洲子街194號5樓之一',
    NULL, 'B2B', '江筱琦', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00475', '李佳宜', NULL, '983105579', NULL,
    NULL, NULL, '612嘉義縣太保市過溝里六合街201巷10號', '612嘉義縣太保市過溝里六合街201巷10號',
    NULL, 'B2B', '李佳宜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00476', '吳秋瑾', NULL, '927608855', NULL,
    NULL, NULL, '804高雄市鼓山區美術東四路376號b1-13F', '804高雄市鼓山區美術東四路376號b1-13F',
    NULL, 'B2B', '吳秋瑾', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00477', '張淑女', NULL, '930331768', NULL,
    NULL, NULL, '220新北市板橋區南雅南路二段11之15號7樓', '220新北市板橋區南雅南路二段11之15號7樓',
    NULL, 'B2B', '張淑女', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00478', '孫嘉蔚', NULL, '916900336', NULL,
    NULL, NULL, '231新北市新店區新北市新店區達觀路14巷2號3樓-3', '231新北市新店區新北市新店區達觀路14巷2號3樓-3',
    NULL, 'B2B', '孫嘉蔚', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00479', '張晨希', NULL, '953858992', NULL,
    NULL, NULL, '106臺北市大安區信義路四段279號B1-1(anytime fitness)', '106臺北市大安區信義路四段279號B1-1(anytime fitness)',
    NULL, 'B2B', '張晨希', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00480', '羅玉枝', NULL, '937465675', NULL,
    NULL, NULL, '334桃園市八德區和平路991巷58弄5號', '334桃園市八德區和平路991巷58弄5號',
    NULL, 'B2B', '羅玉枝', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00481', '萬懷軒', NULL, '988203835', NULL,
    NULL, NULL, '234新北市永和區竹林路39巷6弄18號5樓', '234新北市永和區竹林路39巷6弄18號5樓',
    NULL, 'B2B', '萬懷軒', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00482', '徐溢鑫', NULL, '936924303', NULL,
    NULL, NULL, '235新北市中和區中正路641號四樓', '235新北市中和區中正路641號四樓',
    NULL, 'B2B', '徐溢鑫', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00483', '劉政彥', NULL, '952022896', NULL,
    NULL, NULL, '220新北市板橋區中山路二段465巷16號一樓', '220新北市板橋區中山路二段465巷16號一樓',
    NULL, 'B2B', '劉政彥', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00484', '李佳穎', NULL, '910353136', NULL,
    NULL, NULL, '220新北市板橋區文聖街221號5樓', '220新北市板橋區文聖街221號5樓',
    NULL, 'B2B', '李佳穎', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00485', NULL, NULL, '937023968', NULL,
    NULL, NULL, '112臺北市北投區中和街493巷11弄3號', '112臺北市北投區中和街493巷11弄3號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00486', '范金蘭', NULL, '931131545', NULL,
    NULL, NULL, '235新北市中和區民治街2巷6號4樓', '235新北市中和區民治街2巷6號4樓',
    NULL, 'B2B', '范金蘭', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00487', '邱文雀', NULL, '920104131', NULL,
    NULL, NULL, '235新北市中和區南華路56巷2號3樓', '235新北市中和區南華路56巷2號3樓',
    NULL, 'B2B', '邱文雀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00488', '謝玫霖', NULL, '916150488', NULL,
    NULL, NULL, '238新北市樹林區光興街330號2樓', '238新北市樹林區光興街330號2樓',
    NULL, 'B2B', '謝玫霖', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00489', '關育新', NULL, '911993069', NULL,
    NULL, NULL, '235新北市中和區中山路二段64巷38號四樓', '235新北市中和區中山路二段64巷38號四樓',
    NULL, 'B2B', '關育新', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00490', '江小姐', NULL, '910092286', NULL,
    NULL, NULL, '235新北市中和區華新街91號9樓', '235新北市中和區華新街91號9樓',
    NULL, 'B2B', '江小姐', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00491', '林雅玲', NULL, '930640890', NULL,
    NULL, NULL, '234新北市永和區永元路40巷44弄3號1樓', '234新北市永和區永元路40巷44弄3號1樓',
    NULL, 'B2B', '林雅玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00492', '葉幸敏', NULL, '926154078', NULL,
    NULL, NULL, '242新北市新莊區幸福路812號2樓', '242新北市新莊區幸福路812號2樓',
    NULL, 'B2B', '葉幸敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00493', '陳彥茹', NULL, '933083301', NULL,
    NULL, NULL, '112臺北市北投區關渡路68號3F', '112臺北市北投區關渡路68號3F',
    NULL, 'B2B', '陳彥茹', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00494', '劉芳菱', NULL, '918671973', NULL,
    NULL, NULL, '234新北市永和區保福路1段47巷17號8樓之1', '234新北市永和區保福路1段47巷17號8樓之1',
    NULL, 'B2B', '劉芳菱', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00495', '許雯雁', NULL, '928834622', NULL,
    NULL, NULL, '247新北市蘆洲區中山二路, 263號3樓', '247新北市蘆洲區中山二路, 263號3樓',
    NULL, 'B2B', '許雯雁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00496', '馬文漪', NULL, '935920863', NULL,
    NULL, NULL, '220新北市板橋區大觀路一段35巷7弄18號', '220新北市板橋區大觀路一段35巷7弄18號',
    NULL, 'B2B', '馬文漪', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00497', '邱美貴', NULL, '921966895', NULL,
    NULL, NULL, '220新北市板橋區板橋區信義路279巷15號', '220新北市板橋區板橋區信義路279巷15號',
    NULL, 'B2B', '邱美貴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00498', '鄒安傑', NULL, '953370887', NULL,
    NULL, NULL, '106臺北市大安區和平東路二段177號6F', '106臺北市大安區和平東路二段177號6F',
    NULL, 'B2B', '鄒安傑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00499', '黃義淵', NULL, '973024222', NULL,
    NULL, NULL, '330桃園市桃園區國際路1段413巷36弄20號', '330桃園市桃園區國際路1段413巷36弄20號',
    NULL, 'B2B', '黃義淵', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00500', '吳淑華', NULL, '935262289', NULL,
    NULL, NULL, '220新北市板橋區國泰街75巷28弄62号4F', '220新北市板橋區國泰街75巷28弄62号4F',
    NULL, 'B2B', '吳淑華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00501', '陳姿酈', NULL, '988757870', NULL,
    NULL, NULL, '242新北市新莊區龍安路487巷1弄14號4樓', '242新北市新莊區龍安路487巷1弄14號4樓',
    NULL, 'B2B', '陳姿酈', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00502', '游原德', NULL, '928603958', NULL,
    NULL, NULL, '235新北市中和區興南路一段85巷63號2樓', '235新北市中和區興南路一段85巷63號2樓',
    NULL, 'B2B', '游原德', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00503', '劉至恭', NULL, '937366543', NULL,
    NULL, NULL, '244新北市林口區吉祥路180號13樓', '244新北市林口區吉祥路180號13樓',
    NULL, 'B2B', '劉至恭', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00504', '田耘政', NULL, '925030049', NULL,
    NULL, NULL, '237新北市三峽區永安街27號2樓', '237新北市三峽區永安街27號2樓',
    NULL, 'B2B', '田耘政', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00505', '林沂伶', NULL, '933854847', NULL,
    NULL, NULL, '221新北市汐止區宜興街30巷24號2樓', '221新北市汐止區宜興街30巷24號2樓',
    NULL, 'B2B', '林沂伶', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00506', '陳秀玲', NULL, '932274375', NULL,
    NULL, NULL, '231新北市新店區大豐路16巷21號2樓', '231新北市新店區大豐路16巷21號2樓',
    NULL, 'B2B', '陳秀玲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00507', NULL, NULL, '987343271', NULL,
    NULL, NULL, '235新北市中和區圓通路299 巷3 號3 樓', '235新北市中和區圓通路299 巷3 號3 樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00508', '鄭文蕙', NULL, '958510606', NULL,
    NULL, NULL, '235新北市中和區圓通路145箱9弄20號2樓', '235新北市中和區圓通路145箱9弄20號2樓',
    NULL, 'B2B', '鄭文蕙', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00509', '陳周全', NULL, '909483401', NULL,
    NULL, NULL, '105臺北市敦化北路199巷16弄7號2樓', '105臺北市敦化北路199巷16弄7號2樓',
    NULL, 'B2B', '陳周全', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00510', NULL, NULL, '921294929', NULL,
    NULL, NULL, '屏東縣萬丹鄉和平西路238巷26號', NULL,
    NULL, 'B2B', NULL, '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00511', '黃于珊', NULL, '955271951', NULL,
    NULL, NULL, '新北市三重區捷運路22巷1號9樓', NULL,
    NULL, 'B2B', '黃于珊', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00512', '莊桂英', NULL, '933767296', NULL,
    NULL, NULL, '新北市中和區安平路36巷11號4樓', NULL,
    NULL, 'None', '莊桂英', '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00513', NULL, NULL, '913346764', NULL,
    '宜蘭縣宜蘭市志成路34巷12號', NULL, '宜蘭縣宜蘭市志成路34巷12號', '宜蘭縣宜蘭市志成路34巷12號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00514', '董淑華', NULL, '955183728', NULL,
    '新北市新莊區建興街7號5樓', NULL, NULL, NULL,
    NULL, 'B2B', '董淑華', '0', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00515', '陳師敏', NULL, '911365682', NULL,
    '高雄市左營區重義路22號8樓', NULL, '高雄市左營區重義路22號8樓', '高雄市左營區重義路22號8樓',
    NULL, 'B2B', '陳師敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00516', '沈炳臣', NULL, '03-4381064', NULL,
    '桃園市中壢區榮民南路65巷248號', NULL, '桃園市中壢區榮民南路65巷248號', '桃園市中壢區榮民南路65巷248號',
    NULL, 'B2B', '沈炳臣', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00517', NULL, NULL, '970792743', NULL,
    '新北市中和區秀朗路三段128巷33弄9之1號4樓', NULL, '新北市中和區秀朗路三段128巷33弄9之1號4樓', '新北市中和區秀朗路三段128巷33弄9之1號4樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00518', NULL, NULL, '975862565', NULL,
    '臺中市豐原區水源路坪頂巷15-3號', NULL, '臺中市豐原區水源路坪頂巷15-3號', '臺中市豐原區水源路坪頂巷15-3號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00519', NULL, NULL, '978829008', NULL,
    '臺中市東區十甲東一街48號', NULL, '臺中市東區十甲東一街48號', '臺中市東區十甲東一街48號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00520', NULL, NULL, '928590337', NULL,
    '臺南市安南區安中路二段138巷2號', NULL, '臺南市安南區安中路二段138巷2號', '臺南市安南區安中路二段138巷2號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00521', NULL, NULL, '935958154', NULL,
    '臺南市安平區文平路不197', NULL, '臺南市安平區文平路不197', '臺南市安平區文平路不197',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00522', '左文欣', NULL, '918058436', NULL,
    NULL, NULL, '114臺北市內湖區內湖路一段217巷81號4樓', '114臺北市內湖區內湖路一段217巷81號4樓',
    NULL, 'B2B', '左文欣', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00523', '黃綺岑', NULL, '953923527', NULL,
    NULL, NULL, '220新北市板橋區富山街53巷1弄106號', '220新北市板橋區富山街53巷1弄106號',
    NULL, 'B2B', '黃綺岑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00524', '陳懿慧', NULL, NULL, NULL,
    NULL, NULL, '106臺北市大安區臥龍街43巷9號3樓', '106臺北市大安區臥龍街43巷9號3樓',
    NULL, 'B2B', '陳懿慧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00525', '陳善承', NULL, '933728678', NULL,
    NULL, NULL, '234新北市永和區秀朗路一段150巷4號3樓', '234新北市永和區秀朗路一段150巷4號3樓',
    NULL, 'B2B', '陳善承', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00526', '楊韻妃', NULL, '933044980', NULL,
    NULL, NULL, '251新北市淡水區自立路2-3號15樓', '251新北市淡水區自立路2-3號15樓',
    NULL, 'B2B', '楊韻妃', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00527', '陳舒皊', NULL, '909116384', NULL,
    NULL, NULL, '103臺北市大同區台北市大同區歸綏街126號9樓（請轉交管理室）', '103臺北市大同區台北市大同區歸綏街126號9樓（請轉交管理室）',
    NULL, 'B2B', '陳舒皊', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00528', NULL, NULL, '937908722', NULL,
    NULL, NULL, '269宜蘭縣冬山鄉中正路展南ㄧ巷34號', '269宜蘭縣冬山鄉中正路展南ㄧ巷34號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00529', '蕭甜珍', NULL, '910172465', NULL,
    NULL, NULL, '303新竹縣湖口鄉維東路79巷6號', '303新竹縣湖口鄉維東路79巷6號',
    NULL, 'B2B', '蕭甜珍', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00530', '楊繡如', NULL, '919332644', NULL,
    NULL, NULL, '220新北市板橋區廣和街59-2號10樓', '220新北市板橋區廣和街59-2號10樓',
    NULL, 'B2B', '楊繡如', '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00531', '黃培玉', NULL, '922264381', NULL,
    NULL, NULL, '106臺北市大安區和平東路三段341巷15號四樓', '106臺北市大安區和平東路三段341巷15號四樓',
    NULL, 'B2B', '黃培玉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00532', NULL, NULL, '912006516', NULL,
    NULL, NULL, '302新竹縣竹北市復興三路二段8號8樓', '302新竹縣竹北市復興三路二段8號8樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00533', NULL, NULL, '921579805', NULL,
    NULL, NULL, '333桃園市龜山區大同路281巷8號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00534', NULL, NULL, '921630969', NULL,
    NULL, NULL, '305新竹縣新埔鎮五埔里13鄰新關路1216巷68號', '305新竹縣新埔鎮五埔里13鄰新關路1216巷68號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00535', '蔡克玉', NULL, NULL, NULL,
    '新北市中和區民德路161號4樓', NULL, '新北市中和區民德路161號4樓', '新北市中和區民德路161號4樓',
    NULL, 'B2B', '蔡克玉', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00536', NULL, NULL, NULL, NULL,
    '臺北市文山區和興路6巷16號9樓', NULL, '臺北市文山區和興路6巷16號9樓', '臺北市文山區和興路6巷16號9樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00537', '簡美蓮', NULL, NULL, NULL,
    '宜蘭縣冬山鄉中正路展南一巷34號', NULL, '宜蘭縣冬山鄉中正路展南一巷34號', '宜蘭縣冬山鄉中正路展南一巷34號',
    NULL, 'B2B', '簡美蓮', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00538', '李青繡', NULL, NULL, NULL,
    '彰化縣埔心鄉瑤鳳路一段167號', NULL, '彰化縣埔心鄉瑤鳳路一段167號', '彰化縣埔心鄉瑤鳳路一段167號',
    NULL, 'B2B', '李青繡', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00539', NULL, NULL, '931131855', NULL,
    '新北市新莊區中正路新建巷22弄15號2樓', NULL, '新北市新莊區中正路新建巷22弄15號2樓', '新北市新莊區中正路新建巷22弄15號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00540', NULL, NULL, NULL, NULL,
    '新北市三重區貴陽街31號2樓', NULL, '新北市三重區貴陽街31號2樓', '新北市三重區貴陽街31號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00541', NULL, NULL, '91806631', NULL,
    '新竹市東區東新路160號14F', NULL, '新竹市東區東新路160號14F', '新竹市東區東新路160號14F',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00542', NULL, NULL, '953402653', NULL,
    '新北市新莊區中正路893巷22號12樓', NULL, '新北市新莊區中正路893巷22號12樓', '新北市新莊區中正路893巷22號12樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00543', NULL, NULL, NULL, NULL,
    '新北市新莊區新莊區幸福路779號4樓', NULL, '新北市新莊區新莊區幸福路779號4樓', '新北市新莊區新莊區幸福路779號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00544', NULL, NULL, NULL, NULL,
    '桃園市大溪區員林路一段3巷3號D5-18F', NULL, '桃園市大溪區員林路一段3巷3號D5-18F', '桃園市大溪區員林路一段3巷3號D5-18F',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00545', NULL, NULL, NULL, NULL,
    '臺中市外埔區大馬路424號', NULL, '臺中市外埔區大馬路424號', '臺中市外埔區大馬路424號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00546', '張雅雁', NULL, '972055056', NULL,
    NULL, NULL, '220新北市板橋區大觀路二段174巷138號5樓', '220新北市板橋區大觀路二段174巷138號5樓',
    NULL, 'B2B', '張雅雁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00547', '林美良', NULL, '925033265', NULL,
    NULL, NULL, '220新北市板橋區板橋區南雅南路一段105號', '220新北市板橋區板橋區南雅南路一段105號',
    NULL, 'B2B', '林美良', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00548', NULL, NULL, '988750704', NULL,
    NULL, NULL, '106臺北市大安區信義路三段143號（學務處）', '106臺北市大安區信義路三段143號（學務處）',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00549', '陳宥維', NULL, '972190824', NULL,
    NULL, NULL, '251新北市淡水區251新北市淡水區自強路116巷11號', NULL,
    NULL, 'B2B', '陳宥維', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00550', NULL, NULL, '915225508', NULL,
    NULL, NULL, '320桃園市中壢區龍慈路239巷25號4樓', NULL,
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00551', NULL, NULL, '917208200', NULL,
    NULL, NULL, '241新北市三重區六張街126巷2弄15號3樓', NULL,
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00552', NULL, NULL, '920430719', NULL,
    NULL, NULL, '106臺北市大安區106臺北市大安區龍泉街63號2F', NULL,
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00553', NULL, NULL, '956902556', NULL,
    NULL, NULL, '900屏東縣屏東市民富街6巷12號5樓之3', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00554', NULL, NULL, '919968298', NULL,
    NULL, NULL, '241新北市三重區三賢街125號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00555', NULL, NULL, '909172966', NULL,
    NULL, NULL, '220新北市板橋區新北市板橋區館前西路106號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00556', NULL, NULL, '981501943', NULL,
    NULL, NULL, '244新北市林口區公園路169號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00557', NULL, NULL, '932375989', NULL,
    NULL, NULL, '402臺中市南區忠明南路1108號16樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00558', NULL, NULL, '920732875', NULL,
    NULL, NULL, '234新北市永和區文化路9巷30弄34號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00559', NULL, NULL, '911219793', NULL,
    NULL, NULL, '238新北市樹林區仁愛街71號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00560', NULL, NULL, '928062244', NULL,
    '新北市新店區建安街15巷9號2樓', NULL, '新北市新店區建安街15巷9號2樓', '新北市新店區建安街15巷9號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00561', NULL, NULL, '930660382', NULL,
    NULL, NULL, '247新北市蘆洲區民生街131巷2號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00562', NULL, NULL, '965077673', NULL,
    NULL, NULL, '509彰化縣伸港鄉什股三街89巷6號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00563', NULL, NULL, '918920208', NULL,
    NULL, NULL, '231新北市新店區20張路25巷10號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00564', NULL, NULL, '916918291', NULL,
    NULL, NULL, '114臺北市內湖區內湖路一段47巷18-1號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00565', NULL, NULL, '988069090', NULL,
    NULL, NULL, '106臺北市大安區大安路二段99號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00566', NULL, NULL, '983013599', NULL,
    NULL, NULL, '104臺北市中山區104臺北市中山區農安街160號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00567', NULL, NULL, '986607347', NULL,
    NULL, NULL, '221新北市汐止區湖前街110巷97弄4-4號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00568', NULL, NULL, '912991001', NULL,
    NULL, NULL, '600嘉義市東區彌陀路277號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00569', NULL, NULL, '928011061', NULL,
    '臺中市霧峰區樹仁路121巷2號4樓之1', NULL, '臺中市霧峰區樹仁路121巷2號4樓之1', '臺中市霧峰區樹仁路121巷2號4樓之1',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00570', NULL, NULL, '985786735', NULL,
    NULL, NULL, '300新竹市北區武陵路181號20樓之四', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00571', NULL, NULL, '952373686', NULL,
    NULL, NULL, '235新北市中和區景平路788號10樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00572', NULL, NULL, '926915428', NULL,
    NULL, NULL, '235新北市中和區秀朗路三段10巷16弄4號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00573', NULL, NULL, '922670221', NULL,
    NULL, NULL, '236新北市土城區員林街26-1號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00574', '趙彥強', NULL, '933205283', NULL,
    NULL, NULL, '111臺北市士林區重慶北路4段2號5樓', '111臺北市士林區重慶北路4段2號5樓',
    NULL, 'B2B', '趙彥強', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00575', NULL, NULL, '910032829', NULL,
    NULL, NULL, '325桃園市龍潭區金龍路347巷46號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00576', NULL, NULL, '927606366', NULL,
    NULL, NULL, '234新北市永和區永元路18巷40弄9號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00577', NULL, NULL, '932323657', NULL,
    NULL, NULL, '111臺北市士林區德行西路93巷6弄6號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00578', NULL, NULL, '926087921', NULL,
    NULL, NULL, '235新北市中和區南山路14號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00579', NULL, NULL, '928266541', NULL,
    NULL, NULL, '421臺中市后里區后里路27巷31弄16號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00580', NULL, NULL, '934287097', NULL,
    NULL, NULL, '721臺南市麻豆區14鄰南勢里50-3號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00581', NULL, NULL, '963388477', NULL,
    NULL, NULL, '235新北市中和區建八路162號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00582', NULL, NULL, '932021651', NULL,
    NULL, NULL, '300新竹市香山區香檳二街26巷23號D307', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00583', NULL, NULL, '909952588', NULL,
    NULL, NULL, '231新北市新店區安民街156巷6號8樓', '231新北市新店區安民街156巷6號8樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00584', '謝念育', NULL, '謝念育', NULL,
    NULL, NULL, '106臺北市大安區忠孝東路三段217巷七弄17號7樓之三', '106臺北市大安區忠孝東路三段217巷七弄17號7樓之三',
    NULL, 'B2B', '謝念育', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00585', '張嘉慧', NULL, '955135318', NULL,
    NULL, NULL, '116臺北市文山區景華街147巷3號4樓', NULL,
    NULL, 'B2B', '張嘉慧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00586', NULL, NULL, '933119408', NULL,
    '新北市中和區中山路二段332巷51號9樓', NULL, '新北市中和區中山路二段332巷51號9樓', '新北市中和區中山路二段332巷51號9樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00587', NULL, NULL, '912839721', NULL,
    NULL, NULL, '220新北市板橋區莊崑路63號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00588', NULL, NULL, '920985547', NULL,
    NULL, NULL, '433臺中市沙鹿區日新街130號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00589', NULL, NULL, '912098372', NULL,
    NULL, NULL, '247新北市蘆洲區中正路185巷92號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00590', NULL, NULL, '958547975', NULL,
    NULL, NULL, '557南投縣竹山鎮大義街118號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00591', NULL, NULL, '926211133', NULL,
    NULL, NULL, '202基隆市中正區新豐街162巷45號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00592', NULL, NULL, '922947805', NULL,
    NULL, NULL, '235新北市中和區235新北市中和區中山路三段136巷17號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00593', NULL, NULL, '958216123', NULL,
    NULL, NULL, '207新北市萬里區新北市板橋區貴興路110號8f', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00594', NULL, NULL, '932783187', NULL,
    NULL, NULL, '806高雄市前鎮區明道一街46號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00595', NULL, NULL, '922307301', NULL,
    NULL, NULL, '231新北市新店區二十張路28巷2號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00596', NULL, NULL, '912852520', NULL,
    NULL, NULL, '333桃園市龜山區龍泉街6號三樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00597', NULL, NULL, '939586613', NULL,
    NULL, NULL, '231新北市新店區平等街48巷38號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00598', NULL, NULL, '936840591', NULL,
    NULL, NULL, '407臺中市西屯區西屯區西屯路三段162之57號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00599', NULL, NULL, '937095224', NULL,
    NULL, NULL, '236新北市土城區236新北市土城區裕民路259巷3-1號12樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00600', NULL, NULL, '936991860', NULL,
    NULL, NULL, '407臺中市西屯區櫻花路60巷6號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0060078', '杜雲鳳', NULL, '926651316', NULL,
    NULL, NULL, '新北市新店區中正路700巷79號4樓', NULL,
    NULL, 'B2B', '杜雲鳳', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00601', NULL, NULL, '963230937', NULL,
    NULL, NULL, '100台北市中正區思源街16-1號6樓48室', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00602', NULL, NULL, '921196867', NULL,
    NULL, NULL, '242新北市新莊區新莊區瓊林路42巷11號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00603', NULL, NULL, '933876513', NULL,
    NULL, NULL, '241新北市三重區中正北路174-2號六樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00604', NULL, NULL, '938820919', NULL,
    NULL, NULL, '247新北市蘆洲區民權路190-1號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00605', '陳玉紋', NULL, '928587113', NULL,
    NULL, NULL, '335桃園市大溪區埔頂路二段320號', '335桃園市大溪區埔頂路二段320號',
    NULL, 'B2B', '陳玉紋', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00606', NULL, NULL, '963118480', NULL,
    NULL, NULL, '103臺北市大同區承德路3段285號5樓之9', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00607', NULL, NULL, '934295277', NULL,
    NULL, NULL, '510彰化縣員林市明倫二街15號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00608', NULL, NULL, '952587837', NULL,
    NULL, NULL, '新北市新店區中正路433巷1號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00609', NULL, NULL, '905063591', NULL,
    NULL, NULL, '710臺南市永康區小東路685巷6-22號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00610', NULL, NULL, '934295277', NULL,
    NULL, NULL, '247新北市蘆洲區民族路422巷22-1號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00611', NULL, NULL, '988212808', NULL,
    NULL, NULL, '114臺北市內湖區民權東路六段280巷43號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00612', NULL, NULL, '958906476', NULL,
    NULL, NULL, '234新北市永和區安樂路272巷43弄16號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00613', NULL, NULL, '919938918', NULL,
    NULL, NULL, '236新北市土城區慶祥街1巷23號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00614', NULL, NULL, '986730609', NULL,
    NULL, NULL, '221新北市汐止區橫科路18巷33弄16號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00615', NULL, NULL, '906926063', NULL,
    NULL, NULL, '551南投縣名間鄉名間鄉田仔村中寮巷10鄰1之3號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00616', NULL, NULL, '912629129', NULL,
    NULL, NULL, '432臺中市大肚區遊園路一段87巷4號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00617', NULL, NULL, '930061570', NULL,
    NULL, NULL, '242新北市新莊區242新北市新莊區中平路270巷10弄13號16樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00618', NULL, NULL, '960653371', NULL,
    NULL, NULL, '239新北市鶯歌區鳳吉2街2號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00619', NULL, NULL, '930503627', NULL,
    NULL, NULL, '112臺北市北投區自強街5巷129號（送貨前致電', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00620', NULL, NULL, '920087020', NULL,
    '新北市中和區明禮街31巷6號6樓', NULL, '新北市中和區明禮街31巷6號6樓', '新北市中和區明禮街31巷6號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00621', NULL, NULL, '926874322', NULL,
    NULL, NULL, '235新北市中和區圓通路265巷41號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00622', NULL, NULL, '932798241', NULL,
    NULL, NULL, '704臺南市北區公園南路370巷18號14樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00623', NULL, NULL, '987691689', NULL,
    NULL, NULL, '300新竹市東區300新竹市東區南大路808巷2號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00624', NULL, NULL, '937398012', NULL,
    NULL, NULL, '545南投縣埔里鎮545南投縣埔里鎮同春三街48號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00625', NULL, NULL, '952641875', NULL,
    NULL, NULL, '242新北市新莊區新泰路502巷50號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00626', NULL, NULL, '927189320', NULL,
    NULL, NULL, '242新北市新莊區昌平街82巷13弄12號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00627', NULL, NULL, '910894163', NULL,
    NULL, NULL, '234新北市永和區中山路一段350號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00628', NULL, NULL, '911265108', NULL,
    NULL, NULL, '403臺中市西區403臺中市西區向上南路一段166號19樓之3', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00629', NULL, NULL, '933321695', NULL,
    NULL, NULL, '100臺北市中正區寧波東街24巷10號8樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00630', NULL, NULL, '922926666', NULL,
    NULL, NULL, '406臺中市北屯區梅川西路四段322號15樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00631', NULL, NULL, '952930568', NULL,
    NULL, NULL, '500彰化縣彰化市埔西街31號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00632', NULL, NULL, '937082912', NULL,
    '臺北市松山區南京東路五段206號七樓之一', NULL, '臺北市松山區南京東路五段206號七樓之一', '臺北市松山區南京東路五段206號七樓之一',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00633', NULL, NULL, '980128583', NULL,
    '新北市三重區進安街86號7樓', NULL, '新北市三重區進安街86號7樓', '新北市三重區進安街86號7樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00634', NULL, NULL, '935433687', NULL,
    NULL, NULL, '241新北市三重區安慶街142號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00635', NULL, NULL, '985366216', NULL,
    NULL, NULL, '408臺中市南屯區黎明路2段501號6樓（評管科）', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00636', NULL, NULL, '952505822', NULL,
    NULL, NULL, '508彰化縣和美鎮東安路一巷46弄24號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00637', NULL, NULL, '926379661', NULL,
    NULL, NULL, '220新北市板橋區中正路413巷9號七樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00638', NULL, NULL, '987221227', NULL,
    NULL, NULL, '513彰化縣埔心鄉二抱路二段60號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00639', NULL, NULL, '953074021', NULL,
    NULL, NULL, '413臺中市霧峰區中正路882號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00640', NULL, NULL, '979160111', NULL,
    NULL, NULL, '220新北市板橋區金門街306-2號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00641', NULL, NULL, '977367647', NULL,
    NULL, NULL, '402臺中市南區高工路276號12樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00642', NULL, NULL, '932357606', NULL,
    NULL, NULL, '351苗栗縣頭份市和平路300號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00643', NULL, NULL, '935074618', NULL,
    NULL, NULL, '235新北市中和區235新北市中和區景平路221巷12號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00644', NULL, NULL, '958539523', NULL,
    NULL, NULL, '242新北市新莊區242新北市新莊區思源路195號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00645', NULL, NULL, '972571351', NULL,
    '臺北市中山區南京東路二段24巷8號5樓之4', NULL, '臺北市中山區南京東路二段24巷8號5樓之4', '臺北市中山區南京東路二段24巷8號5樓之4',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00646', NULL, NULL, '933630807', NULL,
    '臺南市北區海安路3段798號19樓之3', NULL, '臺南市北區海安路3段798號19樓之3', '臺南市北區海安路3段798號19樓之3',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00647', NULL, NULL, '937517599', NULL,
    '新北市汐止區大同路二段187巷23號1樓', NULL, '新北市汐止區大同路二段187巷23號1樓', '新北市汐止區大同路二段187巷23號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00648', NULL, NULL, '937148713', NULL,
    '桃園市蘆竹區南山路1段39號6樓', NULL, '桃園市蘆竹區南山路1段39號6樓', '桃園市蘆竹區南山路1段39號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00649', NULL, NULL, '911953915', NULL,
    '新北市三峽區237新北市三峽區大義路229號7樓之2', NULL, '新北市三峽區237新北市三峽區大義路229號7樓之2', '新北市三峽區237新北市三峽區大義路229號7樓之2',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00650', NULL, NULL, NULL, NULL,
    '臺中市河南路4段166號8樓之6', NULL, '臺中市河南路4段166號8樓之6', '臺中市河南路4段166號8樓之6',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00651', '鐘賜源', NULL, '981380051', NULL,
    NULL, NULL, '812高雄市小港區永順街11號', '812高雄市小港區永順街11號',
    NULL, 'B2B', '鐘賜源', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00652', NULL, NULL, '0937913443', NULL,
    '臺北市內湖區星雲街154號5樓', NULL, '臺北市內湖區星雲街154號5樓', '臺北市內湖區星雲街154號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00653', '范素銀', NULL, '932065322', NULL,
    '新北市永和區安樂路198巷7號1樓', NULL, '新北市永和區安樂路198巷7號1樓', '新北市永和區安樂路198巷7號1樓',
    NULL, 'B2B', '范素銀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00654', '楊雅婷', NULL, '911583172', NULL,
    NULL, NULL, '523彰化縣埤頭鄉芙朝村金安路46巷23號', '523彰化縣埤頭鄉芙朝村金安路46巷23號',
    NULL, 'B2B', '楊雅婷', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00655', NULL, NULL, '956378368', NULL,
    NULL, NULL, '205基隆市暖暖區暖暖街281巷76號2樓', '205基隆市暖暖區暖暖街281巷76號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00656', NULL, NULL, '0921815026', NULL,
    '彰化縣溪湖鎮興學街211號', NULL, '彰化縣溪湖鎮興學街211號', '彰化縣溪湖鎮興學街211號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00657', '黃正齡', NULL, '932680089', NULL,
    NULL, NULL, '110臺北市信義區永吉路332號14樓', '110臺北市信義區永吉路332號14樓',
    NULL, 'B2B', '黃正齡', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00658', '孫麗娟', NULL, '920591710', NULL,
    '新北市板橋區仁愛路62巷24弄18-1號2樓', NULL, '新北市板橋區仁愛路62巷24弄18-1號2樓', '新北市板橋區仁愛路62巷24弄18-1號2樓',
    NULL, 'B2B', '孫麗娟', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00659', NULL, NULL, '970005118', NULL,
    '台南市東區中華東路三段452巷8弄22號901室', NULL, '台南市東區中華東路三段452巷8弄22號901室', '台南市東區中華東路三段452巷8弄22號901室',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00660', NULL, NULL, '918002093', NULL,
    '新北市板橋區新海路202號4F', NULL, '新北市板橋區新海路202號4F', '新北市板橋區新海路202號4F',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0066072', '賴靜怡', NULL, NULL, NULL,
    NULL, NULL, '高雄市鳳山區中山路32號', NULL,
    NULL, 'B2B', '賴靜怡', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0066074', '李國光', NULL, '905753641', NULL,
    NULL, NULL, '新北中和門市', NULL,
    NULL, 'B2B', '李國光', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0066077', '鍾文梅', NULL, NULL, NULL,
    NULL, NULL, '新竹市東區龍山東路21號10樓', NULL,
    NULL, 'B2B', '鍾文梅', '31', '宅配', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W0066078', '陳郁靜', NULL, '02-24335650', NULL,
    NULL, NULL, '基隆市安樂區麥金路157-1號4樓', NULL,
    NULL, 'B2B', '陳郁靜', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00661', '余靜華', NULL, '900615616', NULL,
    NULL, NULL, '408臺中市南屯區大墩二街191號', '408臺中市南屯區大墩二街191號',
    NULL, 'B2B', '余靜華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00662', '傅舲箏', NULL, '911176037', NULL,
    NULL, NULL, '600嘉義市西區國城二街45號', '600嘉義市西區國城二街45號',
    NULL, 'B2B', '傅舲箏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00663', NULL, NULL, '86481710', NULL,
    '新北市汐止區汐平路一段六巷10號1樓', NULL, '新北市汐止區汐平路一段六巷10號1樓', '新北市汐止區汐平路一段六巷10號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00664', NULL, NULL, '921079935', NULL,
    '新北市板橋區陽明街46-3號8樓', NULL, '新北市板橋區陽明街46-3號8樓', '新北市板橋區陽明街46-3號8樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00665', NULL, NULL, '29578144', NULL,
    '新北市板橋區國慶路192號11樓', NULL, '新北市板橋區國慶路192號11樓', '新北市板橋區國慶路192號11樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00666', NULL, NULL, '926993772', NULL,
    '高雄市楠梓區通昌街15號', NULL, '高雄市楠梓區通昌街15號', '高雄市楠梓區通昌街15號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00667', '施宜均', NULL, '921311736', NULL,
    NULL, NULL, '506彰化縣福興鄉彰鹿路七段330巷66號', '506彰化縣福興鄉彰鹿路七段330巷66號',
    NULL, 'B2B', '施宜均', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00668', '戚芷芳', NULL, '918867498', NULL,
    '新北市林口區興林路151巷8號10樓', NULL, '新北市林口區興林路151巷8號10樓', '新北市林口區興林路151巷8號10樓',
    NULL, 'B2B', '戚芷芳', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00669', NULL, NULL, '929290121', NULL,
    '高雄市苓雅區民權一路89號14樓之1', NULL, '高雄市苓雅區民權一路89號14樓之1', '高雄市苓雅區民權一路89號14樓之1',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00670', NULL, NULL, '975891029', NULL,
    '新北市土城區延峰街36巷6號3樓', NULL, '新北市土城區延峰街36巷6號3樓', '新北市土城區延峰街36巷6號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W006700', '林泰鋒', NULL, '915892182', NULL,
    NULL, NULL, '高雄市鳳山區八德路155號6樓', NULL,
    NULL, 'B2B', '林泰鋒', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00671', '曾國鈞', NULL, '910576699', NULL,
    NULL, NULL, '540南投縣南新路293巷1號', '540南投縣南新路293巷1號',
    NULL, 'B2B', '曾國鈞', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00672', NULL, NULL, '932189789', NULL,
    '新北市永和區安樂路242-17號9樓', NULL, '新北市永和區安樂路242-17號9樓', '新北市永和區安樂路242-17號9樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00673', NULL, NULL, '910502985', NULL,
    '新北市鶯歌區國中街150號8樓', NULL, '新北市鶯歌區國中街150號8樓', '新北市鶯歌區國中街150號8樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00674', NULL, NULL, '932252001', NULL,
    '臺北市內湖區舊宗路一段30巷18號4樓', NULL, '臺北市內湖區舊宗路一段30巷18號4樓', '臺北市內湖區舊宗路一段30巷18號4樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00675', NULL, NULL, '958325922', NULL,
    '新北市板橋區莊敬路49號10樓', NULL, '新北市板橋區莊敬路49號10樓', '新北市板橋區莊敬路49號10樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00676', NULL, NULL, '939969415', NULL,
    '臺北市文山區木柵路二段109巷25弄84號4樓', NULL, '臺北市文山區木柵路二段109巷25弄84號4樓', '臺北市文山區木柵路二段109巷25弄84號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00677', NULL, NULL, '29430259', NULL,
    '新北市永和區民生路46巷52號7樓', NULL, '新北市永和區民生路46巷52號7樓', '新北市永和區民生路46巷52號7樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00678', NULL, NULL, '229465039', NULL,
    '新北市中和區四維街37巷6-3號4樓', NULL, '新北市中和區四維街37巷6-3號4樓', '新北市中和區四維街37巷6-3號4樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00679', NULL, NULL, '919662229', NULL,
    '新北市土城區中央路一段318巷13弄15號5樓', NULL, '新北市土城區中央路一段318巷13弄15號5樓', '新北市土城區中央路一段318巷13弄15號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00680', NULL, NULL, '983585175', NULL,
    '新北市蘆洲區三民路26巷31弄8號', NULL, '新北市蘆洲區三民路26巷31弄8號', '新北市蘆洲區三民路26巷31弄8號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00681', NULL, NULL, '286262943', NULL,
    '新北市淡水區興福寮88巷89號', NULL, '新北市淡水區興福寮88巷89號', '新北市淡水區興福寮88巷89號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00682', NULL, NULL, '939188752', NULL,
    '臺北市萬華區青年路64號4樓之3', NULL, '臺北市萬華區青年路64號4樓之3', '臺北市萬華區青年路64號4樓之3',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00683', NULL, NULL, '918889148', NULL,
    '新北市五股區登林路81之35號6樓', NULL, '新北市五股區登林路81之35號6樓', '新北市五股區登林路81之35號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00684', NULL, NULL, '977408017', NULL,
    '338桃園市蘆竹區南順一街48巷16號', NULL, '338桃園市蘆竹區南順一街48巷16號', '338桃園市蘆竹區南順一街48巷16號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00685', '陳志寧', NULL, NULL, NULL,
    NULL, NULL, '08181基隆市暖暖區過港路10巷134號10樓', '08181基隆市暖暖區過港路10巷134號10樓',
    NULL, 'B2B', '陳志寧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00686', NULL, NULL, '915777608', NULL,
    '新北市永和區和平街88號2樓', NULL, '新北市永和區和平街88號2樓', '新北市永和區和平街88號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00687', '林曉青', NULL, '911117437', NULL,
    NULL, NULL, '235新北市中和區興南路一段134巷26弄13號', '235新北市中和區興南路一段134巷26弄13號',
    NULL, 'None', '林曉青', '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00688', '王馨儀', NULL, '981128657', NULL,
    NULL, NULL, '801高雄市前金區旺盛街28號8樓', '801高雄市前金區旺盛街28號8樓',
    NULL, 'B2B', '王馨儀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00689', NULL, NULL, '979752931', NULL,
    '220新北市板橋區四維路217號12樓', NULL, '220新北市板橋區四維路217號12樓', '220新北市板橋區四維路217號12樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00690', NULL, NULL, NULL, NULL,
    '新北市永和區水源街2巷11號4樓', NULL, '新北市永和區水源街2巷11號4樓', '新北市永和區水源街2巷11號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00691', NULL, NULL, '912026072', NULL,
    '臺北市大安區和平東路二段107巷16弄7-3號(4樓', NULL, '臺北市大安區和平東路二段107巷16弄7-3號(4樓', '臺北市大安區和平東路二段107巷16弄7-3號(4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00692', NULL, NULL, '953688321', NULL,
    '新北市板橋區民權路202巷1弄22號', NULL, '新北市板橋區民權路202巷1弄22號', '新北市板橋區民權路202巷1弄22號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00693', NULL, NULL, '922540130', NULL,
    '新北市汐止區忠三街117號1樓', NULL, '新北市汐止區忠三街117號1樓', '新北市汐止區忠三街117號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00694', NULL, NULL, '920185976', NULL,
    '台中市北屯區環中路一段1238號', NULL, '台中市北屯區環中路一段1238號', '台中市北屯區環中路一段1238號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00695', '陳惠美', NULL, '918032300', NULL,
    NULL, NULL, '351苗栗縣頭份市中興路389巷2號', '351苗栗縣頭份市中興路389巷2號',
    NULL, 'B2B', '陳惠美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00696', '陳素月', NULL, '921450502', NULL,
    '臺北市文山區福興路108-號4樓', NULL, '臺北市文山區福興路108-號4樓', '臺北市文山區福興路108-號4樓',
    NULL, 'B2B', '陳素月', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00697', NULL, NULL, '912323648', NULL,
    '臺北市士林區天母北路87巷2弄6號6樓', NULL, '臺北市士林區天母北路87巷2弄6號6樓', '臺北市士林區天母北路87巷2弄6號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00698', NULL, NULL, '82624833', NULL,
    '新北市土城區學士路15巷6號4樓', NULL, '新北市土城區學士路15巷6號4樓', '新北市土城區學士路15巷6號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00699', NULL, NULL, '926555148', NULL,
    '新北市中和區中正路801號5樓', NULL, '新北市中和區中正路801號5樓', '新北市中和區中正路801號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00700', '張文靜', NULL, '928264253', NULL,
    '新北市三重區中正南路143巷9號2樓', NULL, '新北市三重區中正南路143巷9號2樓', '新北市三重區中正南路143巷9號2樓',
    NULL, 'B2B', '張文靜', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00701', '蔡宏傑', NULL, '972777479', NULL,
    NULL, NULL, '811高雄市楠梓區楠梓路201號2樓', '811高雄市楠梓區楠梓路201號2樓',
    NULL, 'B2B', '蔡宏傑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00702', '鄭智銘', NULL, '920093579', NULL,
    NULL, NULL, '112臺北市北投區北投區實踐街49巷23號3樓', '112臺北市北投區北投區實踐街49巷23號3樓',
    NULL, 'B2B', '鄭智銘', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00703', NULL, NULL, '983561500', NULL,
    NULL, NULL, '100臺北市中正區北安路630巷9弄7號3樓', '100臺北市中正區北安路630巷9弄7號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00704', '賴愷儀', NULL, '939935940', NULL,
    NULL, NULL, '302新竹縣竹北市莊敬三路66-6號8樓', '302新竹縣竹北市莊敬三路66-6號8樓',
    NULL, 'B2B', '賴愷儀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00705', '許碧霞', NULL, '919552271', NULL,
    NULL, NULL, '108臺北市萬華區西藏路146號1樓', '108臺北市萬華區西藏路146號1樓',
    NULL, 'B2B', '許碧霞', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00706', NULL, NULL, '988808113', NULL,
    NULL, NULL, '231新北市新店區231新北市新店區寶慶街6號23樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00707', NULL, NULL, '986698998', NULL,
    NULL, NULL, '235新北市中和區中和路262號9樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00708', NULL, NULL, '986720708', NULL,
    NULL, NULL, '803高雄市鹽埕區803高雄市鹽埕區必忠街171號4樓之11', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00709', NULL, NULL, '970698688', NULL,
    NULL, NULL, '220新北市板橋區西門街181號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00710', NULL, NULL, '933311776', NULL,
    NULL, NULL, '112臺北市北投區知行路202巷3號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00711', NULL, NULL, '922913933', NULL,
    NULL, NULL, '231新北市新店區北宜路一段18之3號 24樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00712', NULL, NULL, '918079767', NULL,
    NULL, NULL, '235新北市中和區連勝街47-2號12樓-1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00713', NULL, NULL, '972177471', NULL,
    NULL, NULL, '220新北市板橋區翠華街19巷4號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00714', NULL, NULL, '976061612', NULL,
    NULL, NULL, '708臺南市安平區708臺南市安平區健康三街150號9F-1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00715', NULL, NULL, '923720105', NULL,
    NULL, NULL, '110臺北市信義區和平東路三段391巷36號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00716', NULL, NULL, '937313565', NULL,
    NULL, NULL, '800高雄市新興區仁愛二街112巷8號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00717', NULL, NULL, '988063669', NULL,
    NULL, NULL, '221新北市汐止區龍安路16號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00718', NULL, NULL, '911074566', NULL,
    NULL, NULL, '251新北市淡水區新春街134號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00719', NULL, NULL, '934138870', NULL,
    NULL, NULL, '406臺中市北屯區后庄六街68號10樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00720', NULL, NULL, '975819199', NULL,
    NULL, NULL, '114臺北市內湖區內湖區內湖路一段47巷50號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00721', NULL, NULL, '933884442', NULL,
    NULL, NULL, '247新北市蘆洲區長興路298巷12號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00722', NULL, NULL, '912127297', NULL,
    NULL, NULL, '242新北市新莊區中港路531巷36號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00723', NULL, NULL, '937898719', NULL,
    NULL, NULL, '220新北市板橋區莊敬路220巷29弄8號11樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00724', NULL, NULL, '919275115', NULL,
    NULL, NULL, '115臺北市南港區115臺北市南港區重陽路57巷51號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00725', NULL, NULL, '987352882', NULL,
    NULL, NULL, '351苗栗縣頭份市翠亨路152號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00726', NULL, NULL, '980988409', NULL,
    NULL, NULL, '811高雄市楠梓區大學二十五路120號14樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00727', NULL, NULL, '918451242', NULL,
    NULL, NULL, '540南投縣南投市中學西路113巷17號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00728', NULL, NULL, '910346559', NULL,
    NULL, NULL, '238新北市樹林區238新北市樹林區日新街40號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00729', NULL, NULL, '917515902', NULL,
    NULL, NULL, '244新北市林口區仁愛路一段151號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00730', NULL, NULL, '933153717', NULL,
    NULL, NULL, '302新竹縣竹北市科大二街146號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00731', NULL, NULL, '911578837', NULL,
    NULL, NULL, '220新北市板橋區裕民街46巷7號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00732', NULL, NULL, '937282490', NULL,
    NULL, NULL, '500彰化縣彰化市公園路一段215-2號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00733', NULL, NULL, '928097669', NULL,
    NULL, NULL, '220新北市板橋區中山路一段166之1號32樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00734', NULL, NULL, '952221288', NULL,
    NULL, NULL, '220新北市板橋區自強新村5號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00735', NULL, NULL, '973216281', NULL,
    NULL, NULL, '220新北市板橋區溪崑二街23號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00736', NULL, NULL, '919566196', NULL,
    NULL, NULL, '403臺中市西區民權路225巷7號5F', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00737', NULL, NULL, '955778055', NULL,
    NULL, NULL, '116臺北市文山區光輝路30巷31號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00738', NULL, NULL, '911635712', NULL,
    NULL, NULL, '235新北市中和區南工路85巷10號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00739', NULL, NULL, '975338178', NULL,
    NULL, NULL, '300新竹市東區慈濟路212號10F', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00740', NULL, NULL, '928912826', NULL,
    NULL, NULL, '247新北市蘆洲區長安街375巷34號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00741', NULL, NULL, '926535597', NULL,
    NULL, NULL, '112臺北市北投區義方街43號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00742', NULL, NULL, '919321011', NULL,
    NULL, NULL, '106臺北市大安區敦化南路二段11巷6號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00743', NULL, NULL, '988750704', NULL,
    NULL, NULL, '103臺北市大同區103臺北市大同區承德路三段212號2樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00744', NULL, NULL, '963627691', NULL,
    NULL, NULL, '220新北市板橋區篤行路2段161巷10號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00745', NULL, NULL, '935324051', NULL,
    NULL, NULL, '234新北市永和區永貞路417巷23號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00746', NULL, NULL, '939678559', NULL,
    NULL, NULL, '221新北市汐止區國興街30巷16號12樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00747', NULL, NULL, '973306720', NULL,
    NULL, NULL, '434臺中市龍井區434臺中市龍井區新興路25巷4弄2號4樓（503室）', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00748', NULL, NULL, '915015935', NULL,
    NULL, NULL, '241新北市三重區新北大道一段172號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00749', NULL, NULL, '958255716', NULL,
    NULL, NULL, '812高雄市小港區康莊路76號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00750', NULL, NULL, '911418777', NULL,
    NULL, NULL, '542南投縣中原里15鄰坪腳巷12號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00751', NULL, NULL, '935164813', NULL,
    NULL, NULL, '105臺北市松山區光復北路6-1號9樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00752', NULL, NULL, '953603969', NULL,
    NULL, NULL, '236新北市土城區236新北市土城區學府路一段37巷28號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00753', NULL, NULL, '963638303', NULL,
    NULL, NULL, '115臺北市南港區研究院路三段86巷8號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00754', NULL, NULL, '913677033', NULL,
    NULL, NULL, '251新北市淡水區中山路90巷28號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00755', NULL, NULL, '912537574', NULL,
    NULL, NULL, '300新竹市東區關新路19巷52號11樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00756', NULL, NULL, '910312607', NULL,
    NULL, NULL, '338桃園市蘆竹區龍安街三段129巷20號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00757', NULL, NULL, '966560960', NULL,
    NULL, NULL, '247新北市蘆洲區中正路185巷3弄49號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00758', NULL, NULL, '966616017', NULL,
    NULL, NULL, '401臺中市東區台中市東區振興路443巷57號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00759', NULL, NULL, '960585759', NULL,
    NULL, NULL, '236新北市土城區學府路一段207號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00760', NULL, NULL, '919391411', NULL,
    NULL, NULL, '327桃園市新屋區校前路72號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00761', NULL, NULL, '920185976', NULL,
    NULL, NULL, '台中市北屯區環中路一段1238號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00762', NULL, NULL, '921399382', NULL,
    NULL, NULL, '新北市板橋區長安街48巷13號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00763', NULL, NULL, '952661089', NULL,
    NULL, NULL, '231新北市新店區中興路一段298號8樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00764', NULL, NULL, '920639536', NULL,
    NULL, NULL, '37新北市三峽區中正路一段151號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00765', NULL, NULL, '933218362', NULL,
    NULL, NULL, '235新北市中和區新生街233巷6號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00766', NULL, NULL, '960928186', NULL,
    NULL, NULL, '台中市大甲區經國路1788巷27弄33號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00767', NULL, NULL, '921818375', NULL,
    NULL, NULL, '100臺北市中正區重慶南路二段86巷13號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00768', NULL, NULL, '952165526', NULL,
    NULL, NULL, '241新北市三重區溪尾街328之15號14樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00769', NULL, NULL, '915984961', NULL,
    NULL, NULL, '236新北市土城區裕生路26號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00770', NULL, NULL, '927125258', NULL,
    NULL, NULL, '台北市北投區知行路202巷2號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00771', NULL, NULL, '988600209', NULL,
    NULL, NULL, '234新北市永和區成功路一段64巷18號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00772', NULL, NULL, '919381220', NULL,
    NULL, NULL, '114臺北市內湖區台北市內湖區金湖路363巷133弄9號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00773', NULL, NULL, '912912308', NULL,
    '雲林縣斗南鎮永安街186號9樓', NULL, '雲林縣斗南鎮永安街186號9樓', '雲林縣斗南鎮永安街186號9樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00774', NULL, NULL, '02-82927686', NULL,
    '新北市五股區御史路90號5樓', NULL, '新北市五股區御史路90號5樓', '新北市五股區御史路90號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00775', NULL, NULL, '961297971', NULL,
    '苗栗縣竹南鎮中正路43號', NULL, '苗栗縣竹南鎮中正路43號', '苗栗縣竹南鎮中正路43號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00776', NULL, NULL, '917180818', NULL,
    '新北市樹林區日新街40號5樓', NULL, '新北市樹林區日新街40號5樓', '新北市樹林區日新街40號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00777', NULL, NULL, '923913135', NULL,
    NULL, NULL, '330桃園市桃園區忠二路198巷30號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00778', NULL, NULL, '926338531', NULL,
    NULL, NULL, '204基隆市安樂區基金一路164號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00779', NULL, NULL, '910036208', NULL,
    NULL, NULL, '235新北市中和區中安街106號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00780', NULL, NULL, '910119356', NULL,
    NULL, NULL, '231新北市新店區231新北市新店區民權路127巷2號15樓之5', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00781', NULL, NULL, '0928813823', NULL,
    '基隆市七堵區永富路170號2樓', NULL, '基隆市七堵區永富路170號2樓', '基隆市七堵區永富路170號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00782', NULL, NULL, '975978727', NULL,
    NULL, NULL, '220新北市板橋區華東街322號11戶', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00783', NULL, NULL, '939442797', NULL,
    NULL, NULL, '220新北市板橋區民生路三段317號33樓之六', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00784', NULL, NULL, '928962857', NULL,
    NULL, NULL, '220新北市板橋區國泰街75巷28弄9號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00785', NULL, NULL, '958707996', NULL,
    '高雄市苓雅區林森二路57巷38號', NULL, '高雄市苓雅區林森二路57巷38號', '高雄市苓雅區林森二路57巷38號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00786', NULL, NULL, '912312333', NULL,
    NULL, NULL, '204基隆市安樂區武聖街49巷47號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00787', NULL, NULL, '982189189', NULL,
    NULL, NULL, '221新北市汐止區忠三街34號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00788', NULL, NULL, '915968808', NULL,
    NULL, NULL, '103臺北市大同區雙連街41號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00789', NULL, NULL, '972953578', NULL,
    NULL, NULL, '432臺中市大肚區中蔗路28-29號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00790', NULL, NULL, '921369342', NULL,
    NULL, NULL, '404臺中市北區武漢街84號2樓之三', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00791', NULL, NULL, '958611581', NULL,
    NULL, NULL, '235新北市中和區國光街2巷7號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00792', NULL, NULL, '953888915', NULL,
    NULL, NULL, '新北市板橋區長安街51巷7號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00793', NULL, NULL, '987560862', NULL,
    NULL, NULL, '110臺北市信義區吳興街600巷51弄10號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00794', NULL, NULL, '936067325', NULL,
    NULL, NULL, '231新北市新店區中央三街27號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00795', NULL, NULL, '963280020', NULL,
    NULL, NULL, '206基隆市七堵區206基隆市七堵區永富路208號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00796', NULL, NULL, '958898350', NULL,
    NULL, NULL, '266宜蘭縣三星鄉大隱三路266巷23號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00797', NULL, NULL, '939945722', NULL,
    NULL, NULL, '220新北市板橋區國慶路188號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00798', NULL, NULL, '920599332', NULL,
    NULL, NULL, '235新北市中和區連城路99巷11號17樓之三', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00799', NULL, NULL, '928312165', NULL,
    NULL, NULL, '234新北市永和區保安路10號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00800', NULL, NULL, '919523344', NULL,
    NULL, NULL, '新北市中和區興南路二段34巷20-3號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00801', NULL, NULL, '972190491', NULL,
    NULL, NULL, '220新北市板橋區金門街297巷6號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00802', NULL, NULL, '916908014', NULL,
    NULL, NULL, '221新北市汐止區翠峰街二巷九弄24號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00803', NULL, NULL, '921416055', NULL,
    NULL, NULL, '111臺北市士林區中山北路七段82巷10弄10號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00804', NULL, NULL, '932061590', NULL,
    NULL, NULL, '247新北市蘆洲區集賢路222巷1號9樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00805', NULL, NULL, '963005413', NULL,
    NULL, NULL, '220新北市板橋區雙十路二段46巷19號二樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00806', NULL, NULL, '937096419', NULL,
    NULL, NULL, '新北市新店區北新路一段297巷10號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00807', NULL, NULL, '929926786', NULL,
    NULL, NULL, '235新北市中和區忠孝街2巷2-9號7樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00808', NULL, NULL, '926010232', NULL,
    NULL, NULL, '432臺中市大肚區432臺中市大肚區沙田路一段710巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00809', NULL, NULL, '924123926', NULL,
    NULL, NULL, '235新北市中和區連城路99巷7號8樓之二', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00810', NULL, NULL, '976180258', NULL,
    NULL, NULL, '231新北市新店區安德街116巷26弄12號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00811', NULL, NULL, '920611210', NULL,
    NULL, NULL, '247新北市蘆洲區中興街125號4樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00812', NULL, NULL, '932157825', NULL,
    NULL, NULL, '220新北市板橋區四川路二段100-5號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00813', NULL, NULL, '938788625', NULL,
    NULL, NULL, '236新北市廣福街179巷6號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00814', NULL, NULL, '982311047', NULL,
    NULL, NULL, '231新北市新店區安祥路110巷41號17樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00815', NULL, NULL, '918225625', NULL,
    NULL, NULL, '116臺北市文山區富山路2-3號1楼', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00816', NULL, NULL, '987100587', NULL,
    NULL, NULL, '242新北市新莊區中和街119號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00817', NULL, NULL, '935223385', NULL,
    NULL, NULL, '111臺北市士林區中山北路七段14巷65弄13號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00818', NULL, NULL, '926655265', NULL,
    NULL, NULL, '551南投縣名間鄉彰南路25號8樓之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00819', NULL, NULL, '919469179', NULL,
    NULL, NULL, '108臺北市萬華區萬大路423巷28弄1號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00820', NULL, NULL, '937827809', NULL,
    NULL, NULL, '242新北市新莊區中平路103號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00821', NULL, NULL, '926283392', NULL,
    NULL, NULL, '220新北市板橋區廣和街53號13樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00822', NULL, NULL, '932319977', NULL,
    NULL, NULL, '231新北市新店區中華路60巷61號4樓', NULL,
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00823', NULL, NULL, '986125115', NULL,
    NULL, NULL, '106臺北市大安區仁愛路三段5巷3弄8-7號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00824', NULL, NULL, '909067253', NULL,
    NULL, NULL, '111臺北市士林區延平北路六段116巷23號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00825', NULL, NULL, '982609508', NULL,
    NULL, NULL, '241新北市三重區文化北路118巷29號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00826', NULL, NULL, '955132762', NULL,
    NULL, NULL, '234新北市永和區復興路61號16樓之三', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00827', NULL, NULL, '903828185', NULL,
    NULL, NULL, '920屏東縣潮州鎮蓬萊里榮田路二巷32號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00828', NULL, NULL, '916234177', NULL,
    NULL, NULL, '220新北市板橋區中正路341巷34號1樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00829', NULL, NULL, '916234177', NULL,
    NULL, NULL, '234新北市永和區民樂街55巷1號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00830', NULL, NULL, '920010664', NULL,
    NULL, NULL, '235新北市中和區景新街160巷9號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00831', NULL, NULL, '918915006', NULL,
    NULL, NULL, '220新北市板橋區幸福路32巷2弄17-1號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00832', NULL, NULL, '913770235', NULL,
    NULL, NULL, '235新北市中和區中正路517號13樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00833', NULL, NULL, '935391192', NULL,
    NULL, NULL, '236新北市土城區236新北市土城區金城路三段60巷12號14樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00834', NULL, NULL, '917563567', NULL,
    NULL, NULL, '234新北市永和區環河西路一段91-1號26樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00835', NULL, NULL, '913729532', NULL,
    NULL, NULL, '235新北市中和區南華路17-2號11樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00836', NULL, NULL, '954087827', NULL,
    NULL, NULL, '403臺中市西區忠明南路118號7樓之3', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00837', NULL, NULL, '932317909', NULL,
    NULL, NULL, '112臺北市北投區泉源路220號 陽明山臻愛樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00838', NULL, NULL, '952739760', NULL,
    NULL, NULL, '234新北市永和區中山路一段38號6樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00839', NULL, NULL, '932357883', NULL,
    NULL, NULL, '241新北市三重區捷運路11號（管理室林先生代收）', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00840', NULL, NULL, '953843308', NULL,
    NULL, NULL, '237新北市三峽區大埔里柑樹路2巷90號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00841', NULL, NULL, '975248775', NULL,
    NULL, NULL, '351苗栗縣頭份市新華里18鄰六合二村43號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00842', NULL, NULL, '983728038', NULL,
    NULL, NULL, '220新北市板橋區華興街31巷9號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00843', NULL, NULL, '939181399', NULL,
    NULL, NULL, '105臺北市松山區南京東路五段212號11樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00844', NULL, NULL, '919202926', NULL,
    NULL, NULL, '235新北市中和區中山路2段2巷45弄26-11號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00845', NULL, NULL, '915736192', NULL,
    NULL, NULL, '820高雄市岡山區華園路177巷1弄3號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00846', NULL, NULL, '910666204', NULL,
    NULL, NULL, '235新北市中和區員山路148巷23弄15號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00847', NULL, NULL, '912206614', NULL,
    NULL, NULL, '100臺北市中正區大埔街25巷6號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00848', NULL, NULL, '922969785', NULL,
    NULL, NULL, '236新北市土城區金城路三段93巷9號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00849', NULL, NULL, '918294861', NULL,
    NULL, NULL, '220新北市板橋區板新路237號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00850', NULL, NULL, '939312656', NULL,
    '新北市中和區台新街43號6樓', NULL, '新北市中和區台新街43號6樓', '新北市中和區台新街43號6樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00851', NULL, NULL, '915369001', NULL,
    NULL, NULL, '427臺中市潭子區潭子區大成街3巷2號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00852', NULL, NULL, '933256846', NULL,
    NULL, NULL, '234新北市永和區上林里竹林路75巷33弄21號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00853', NULL, NULL, '975055630', NULL,
    NULL, NULL, '238新北市樹林區保安二街40巷27號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00854', NULL, NULL, '937326219', NULL,
    NULL, NULL, '235新北市中和區中正路169號13樓之10', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00855', NULL, NULL, '930216483', NULL,
    NULL, NULL, '106臺北市大安區臥龍街195巷21號2樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00856', NULL, NULL, '912787807', NULL,
    NULL, NULL, '900屏東縣屏東市福建路100號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00857', NULL, NULL, '924120903', NULL,
    NULL, NULL, '402臺中市南區南平路150號', NULL,
    NULL, 'B2B', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00858', NULL, NULL, '988014621', NULL,
    '臺中市太平區長億四街27號4樓', NULL, '臺中市太平區長億四街27號4樓', '臺中市太平區長億四街27號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00859', NULL, NULL, '917283938', NULL,
    '新北市中和區景平路153之2號14樓', NULL, '新北市中和區景平路153之2號14樓', '新北市中和區景平路153之2號14樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00860', NULL, NULL, '911202848', NULL,
    NULL, NULL, '238新北市樹林區大安路219號11樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00861', NULL, NULL, '983231152', NULL,
    NULL, NULL, '807高雄市鼎新路199巷9號13樓之4', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00862', NULL, NULL, '988700742', NULL,
    '新北市板橋區文化路二段124巷12號', NULL, '新北市板橋區文化路二段124巷12號', '新北市板橋區文化路二段124巷12號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00863', NULL, NULL, '222170361', NULL,
    '新北市新店區長春路21巷46號', NULL, '新北市新店區長春路21巷46號', '新北市新店區長春路21巷46號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00864', NULL, NULL, '916362328', NULL,
    NULL, NULL, '242新北市新莊區中榮街56巷7號5樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00865', NULL, NULL, '919355398', NULL,
    NULL, NULL, '244新北市林口區文化一路一段150號7樓之5', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00866', '張怡苓', NULL, '03-4207004', NULL,
    '桃園市楊梅區民族路五段147巷6弄14號', NULL, '桃園市楊梅區民族路五段147巷6弄14號', '桃園市楊梅區民族路五段147巷6弄14號',
    NULL, 'B2B', '張怡苓', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00867', NULL, NULL, '913181702', NULL,
    NULL, NULL, '116臺北市文山區福興路95巷25號9樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00868', NULL, NULL, '978669625', NULL,
    NULL, NULL, '104臺北市中山區104臺北市中山區新生北路二段28巷3号5楼之2', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00869', NULL, NULL, '936035992', NULL,
    '新北市新莊區新莊區中港路206巷1號5樓', NULL, '新北市新莊區新莊區中港路206巷1號5樓', '新北市新莊區新莊區中港路206巷1號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00870', NULL, NULL, '910358035', NULL,
    '新北市板橋區漢生東路73巷27號1樓', NULL, '新北市板橋區漢生東路73巷27號1樓', '新北市板橋區漢生東路73巷27號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00871', NULL, NULL, '933135313', NULL,
    NULL, NULL, '中正路29號6樓', '中正路29號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00872', NULL, NULL, '02-27034045', NULL,
    '臺北市大安區復興南路2段148巷4號2樓', NULL, '臺北市大安區復興南路2段148巷4號2樓', '臺北市大安區復興南路2段148巷4號2樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00873', '王瑜蔓', NULL, '966117830', NULL,
    NULL, NULL, '235新北市中和區興南路二段34巷26弄7號5樓', '235新北市中和區興南路二段34巷26弄7號5樓',
    NULL, 'B2B', '王瑜蔓', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00874', NULL, NULL, '981767907', NULL,
    '新北市汐止區水源路二段32號13樓', NULL, '新北市汐止區水源路二段32號13樓', '新北市汐止區水源路二段32號13樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00875', NULL, NULL, '62580111', NULL,
    '臺南市中西區文和街178號', NULL, '臺南市中西區文和街178號', '臺南市中西區文和街178號',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00876', '李怡瑩', NULL, '980066501', NULL,
    NULL, NULL, '411臺中市太平區育仁路192號4樓之6', '411臺中市太平區育仁路192號4樓之6',
    NULL, 'B2B', '李怡瑩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00877', NULL, NULL, '983597974', NULL,
    '臺中市北屯區安順東阿街2號13樓', NULL, '臺中市北屯區安順東阿街2號13樓', '臺中市北屯區安順東阿街2號13樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00878', '劉麗娟', NULL, '938321392', NULL,
    NULL, NULL, '510彰化縣員林市溝皂五街53號', '510彰化縣員林市溝皂五街53號',
    NULL, 'B2B', '劉麗娟', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00879', NULL, NULL, '916736601', NULL,
    '新北市汐止區保長路91號9樓', NULL, '新北市汐止區保長路91號9樓', '新北市汐止區保長路91號9樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00880', NULL, NULL, '937407207', NULL,
    '台北市北投區中央北路三段40巷19弄22號3樓', NULL, '台北市北投區中央北路三段40巷19弄22號3樓', '台北市北投區中央北路三段40巷19弄22號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00881', NULL, NULL, '910212499', NULL,
    '臺北市大安區和平東路三段228巷45號6F', NULL, '臺北市大安區和平東路三段228巷45號6F', '臺北市大安區和平東路三段228巷45號6F',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00882', NULL, NULL, '912761951', NULL,
    '新北市新莊區中正路829巷22弄1號4樓', NULL, '新北市新莊區中正路829巷22弄1號4樓', '新北市新莊區中正路829巷22弄1號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00883', '魏筱薇', NULL, '981745239', NULL,
    NULL, NULL, '542南投縣草屯鎮碧州里復興路28巷12號', '542南投縣草屯鎮碧州里復興路28巷12號',
    NULL, 'B2B', '魏筱薇', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00884', NULL, NULL, '229009731', NULL,
    '新北市泰山區仁義路163號3樓', NULL, '新北市泰山區仁義路163號3樓', '新北市泰山區仁義路163號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00885', NULL, NULL, '920871512', NULL,
    '臺北市萬華區艋舺大道206 號1 樓', NULL, '臺北市萬華區艋舺大道206 號1 樓', '臺北市萬華區艋舺大道206 號1 樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00886', '張雅閔', NULL, '921039006', NULL,
    NULL, NULL, '242新北市新莊區中央路208號13樓', '242新北市新莊區中央路208號13樓',
    NULL, 'B2B', '張雅閔', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00887', NULL, NULL, '988035665', NULL,
    '新北市林口區文化二路二段153號5樓之2', NULL, '新北市林口區文化二路二段153號5樓之2', '新北市林口區文化二路二段153號5樓之2',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00888', NULL, NULL, '958561719', NULL,
    '新北市中和區民安街103號10樓', NULL, '新北市中和區民安街103號10樓', '新北市中和區民安街103號10樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00889', '邱齡慧', NULL, '916105515', NULL,
    NULL, NULL, '546南投縣仁愛鄉南豐村中正路27之1號', '546南投縣仁愛鄉南豐村中正路27之1號',
    NULL, 'B2B', '邱齡慧', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00890', '劉珈妙', NULL, '422334148', NULL,
    NULL, NULL, '404臺中市北區東光三街六號', '404臺中市北區東光三街六號',
    NULL, 'B2B', '劉珈妙', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00891', '林文鈴', NULL, '928362655', NULL,
    NULL, NULL, '512彰化縣永靖鄉光雲村劉厝巷35弄100衖16號', '512彰化縣永靖鄉光雲村劉厝巷35弄100衖16號',
    NULL, 'B2B', '林文鈴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00892', '任思瑩', NULL, '988666015', NULL,
    NULL, NULL, '235新北市中和區中山路三段22號5樓', '235新北市中和區中山路三段22號5樓',
    NULL, 'B2B', '任思瑩', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00893', NULL, NULL, '03-4915067', NULL,
    '桃園市楊梅區光裕南街96巷24號', NULL, '桃園市楊梅區光裕南街96巷24號', '桃園市楊梅區光裕南街96巷24號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00894', '楊舒晴', NULL, '919293223', NULL,
    NULL, NULL, '201基隆市信義區深溪路81巷20號', '201基隆市信義區深溪路81巷20號',
    NULL, 'B2B', '楊舒晴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00895', NULL, NULL, '975293559', NULL,
    '臺北市內湖區康樂街136巷28號一樓', NULL, '臺北市內湖區康樂街136巷28號一樓', '臺北市內湖區康樂街136巷28號一樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00896', NULL, NULL, '916094289', NULL,
    '台南市南區新和橫路15號', NULL, '台南市南區新和橫路15號', '台南市南區新和橫路15號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00897', NULL, NULL, '935135144', NULL,
    '新北市淡水區淡金路二段373號9樓', NULL, '新北市淡水區淡金路二段373號9樓', '新北市淡水區淡金路二段373號9樓',
    NULL, 'None', NULL, '1', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00898', NULL, NULL, NULL, NULL,
    '4臺北市內湖區內湖路2段253巷30號1樓', NULL, '4臺北市內湖區內湖路2段253巷30號1樓', '4臺北市內湖區內湖路2段253巷30號1樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00899', NULL, NULL, '928592628', NULL,
    '臺北市松山區南京東路五段250巷36弄16號4樓', NULL, '臺北市松山區南京東路五段250巷36弄16號4樓', '臺北市松山區南京東路五段250巷36弄16號4樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00900', NULL, NULL, NULL, NULL,
    '新北市新莊區福德一街37號7樓', NULL, '新北市新莊區福德一街37號7樓', '新北市新莊區福德一街37號7樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00901', NULL, NULL, NULL, NULL,
    '新北市永和區中正路442巷24號5樓', NULL, '新北市永和區中正路442巷24號5樓', '新北市永和區中正路442巷24號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00902', NULL, NULL, NULL, NULL,
    '300新竹市東區300新竹市東區南大路473巷7弄21號', NULL, '300新竹市東區300新竹市東區南大路473巷7弄21號', '300新竹市東區300新竹市東區南大路473巷7弄21號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00903', NULL, NULL, '933989896', NULL,
    '新北市新莊區龍安路69巷26號10樓', NULL, '新北市新莊區龍安路69巷26號10樓', '新北市新莊區龍安路69巷26號10樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00904', NULL, NULL, NULL, NULL,
    '新北市中和區中和路262巷14號2樓', NULL, '新北市中和區中和路262巷14號2樓', '新北市中和區中和路262巷14號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00905', NULL, NULL, '0938-141-008', NULL,
    '新北市土城區中央路二段2號6樓', NULL, '新北市土城區中央路二段2號6樓', '新北市土城區中央路二段2號6樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00906', NULL, NULL, '0963-103-343', NULL,
    '新北市淡水區鄧公路33巷21號2樓', NULL, '新北市淡水區鄧公路33巷21號2樓', '新北市淡水區鄧公路33巷21號2樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00907', NULL, NULL, NULL, NULL,
    '高雄市鳳山區善志街21號13樓', NULL, '高雄市鳳山區善志街21號13樓', '高雄市鳳山區善志街21號13樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00908', NULL, NULL, NULL, NULL,
    '台中市太平區正光街60巷3號', NULL, '台中市太平區正光街60巷3號', '台中市太平區正光街60巷3號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00909', NULL, NULL, '937620528', NULL,
    '高雄市鹽埕區興華街54號', NULL, '高雄市鹽埕區興華街54號', '高雄市鹽埕區興華街54號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00910', NULL, NULL, '952612113', NULL,
    '基隆市安樂區基金三路46巷3號6F', NULL, '基隆市安樂區基金三路46巷3號6F', '基隆市安樂區基金三路46巷3號6F',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00911', NULL, NULL, '936510375', NULL,
    NULL, NULL, '237新北市三峽區長泰街49號4樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00912', NULL, NULL, '955222982', NULL,
    NULL, NULL, '238新北市樹林區三俊街65巷11弄10號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00913', NULL, NULL, '912300535', NULL,
    NULL, NULL, '242新北市新莊區民安路137巷1弄1號3樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00914', '莊淑雯', NULL, '910093504', NULL,
    NULL, NULL, '251新北市淡水區新市二路二段88號8樓', '251新北市淡水區新市二路二段88號8樓',
    NULL, 'B2B', '莊淑雯', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00915', '張仁華', NULL, '932213799', NULL,
    NULL, NULL, '242新北市新莊區昌平街90號7樓', '242新北市新莊區昌平街90號7樓',
    NULL, 'B2B', '張仁華', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00916', NULL, NULL, '933850235', NULL,
    '新北市永和區四維街99號3樓', NULL, '新北市永和區四維街99號3樓', '新北市永和區四維街99號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00917', NULL, NULL, '953605148', NULL,
    '新竹市北區北新街93號7樓', NULL, '新竹市北區北新街93號7樓', '新竹市北區北新街93號7樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00918', NULL, NULL, '985431656', NULL,
    NULL, NULL, '南投縣埔里鎮梅子路42-18號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00919', '蔡如音', NULL, NULL, NULL,
    '116臺北市文山區116臺北市文山區指南路二段45巷16號三樓', NULL, '116臺北市文山區116臺北市文山區指南路二段45巷16號三樓', '116臺北市文山區116臺北市文山區指南路二段45巷16號三樓',
    NULL, 'B2B', '蔡如音', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00920', '呂科緣', NULL, NULL, NULL,
    '220新北市板橋區三民路二段正隆巷12弄二號五樓', NULL, '220新北市板橋區三民路二段正隆巷12弄二號五樓', '220新北市板橋區三民路二段正隆巷12弄二號五樓',
    NULL, 'B2B', '呂科緣', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W00999', '劉惠美', NULL, '917245355', NULL,
    NULL, '238.0', '238新北市樹林區大義路216號12樓', NULL,
    NULL, 'B2B', '劉惠美', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01001', '蘇純儀', NULL, NULL, NULL,
    '235新北市中和區圓通路369巷173弄6號3樓', NULL, '235新北市中和區圓通路369巷173弄6號3樓', '235新北市中和區圓通路369巷173弄6號3樓',
    NULL, 'B2B', '蘇純儀', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01002', '邱奕勝', NULL, '222741257', NULL,
    '新北取貨', NULL, '新北取貨', '新北取貨',
    NULL, 'B2B', '邱奕勝', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01003', '簡湘芳', NULL, '04-22618875', NULL,
    '402臺中市南區台中市南區文心南路901巷31號10樓', NULL, '402臺中市南區台中市南區文心南路901巷31號10樓', '402臺中市南區台中市南區文心南路901巷31號10樓',
    NULL, 'B2B', '簡湘芳', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01004', '朱淑芳', NULL, '933777221', NULL,
    '330桃園市桃園區昆明路138巷30號', '330.0', '330桃園市桃園區昆明路138巷30號', '330桃園市桃園區昆明路138巷30號',
    NULL, 'B2B', '朱淑芳', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01005', NULL, NULL, '910032336', NULL,
    '新北市中和區中正路218-1號15樓', NULL, '新北市中和區中正路218-1號15樓', '新北市中和區中正路218-1號15樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01006', '何蕙如', NULL, NULL, NULL,
    '高雄市燕巢區義大路7號義大癌治療醫院8D護理站', '824.0', '高雄市燕巢區義大路7號義大癌治療醫院8D護理站', '高雄市燕巢區義大路7號義大癌治療醫院8D護理站',
    NULL, 'B2B', '何蕙如', '31', NULL, NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01007', '施瓊雲', NULL, '0963352686', NULL,
    NULL, NULL, '新北市永和區環河東路１段66號13樓', NULL,
    NULL, 'B2B', '施瓊雲', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01010', '陳亭羽', NULL, '0919996319', NULL,
    NULL, NULL, '臺北市內湖區民權東路６段191巷20弄20號1樓', NULL,
    NULL, 'B2B', '陳亭羽', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01012', '蔡鳳儀', NULL, '0938093278', NULL,
    NULL, NULL, '新北市蘆洲區九芎街59號7號', NULL,
    NULL, 'B2B', '蔡鳳儀', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01013', '鍾慧玲', NULL, '0953538809', NULL,
    '新北市汐止區福德二路236號4樓之一', '221.0', '新北市汐止區福德二路236號4樓之一', '新北市汐止區福德二路236號4樓之一',
    NULL, 'B2B', '鍾慧玲', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W01014', '蔡伃筑', NULL, '0909224392', NULL,
    '新北市土城區金城路3段178巷6號7樓', NULL, '新北市土城區金城路3段178巷6號7樓', '新北市土城區金城路3段178巷6號7樓',
    NULL, 'B2B', '蔡伃筑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W02', NULL, NULL, '0953123353', NULL,
    '臺北市堤頂大道二段483號', NULL, '臺北市堤頂大道二段483號', '臺北市堤頂大道二段483號',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W03', '林怡君', NULL, '0910382371', NULL,
    '臺北市內湖路一段1巷9弄32號3樓', NULL, '臺北市內湖路一段1巷9弄32號3樓', '臺北市內湖路一段1巷9弄32號3樓',
    NULL, 'B2B', '林怡君', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W04', '蔡Samantha', NULL, '0988-073021', NULL,
    '新北市新莊區立信三街12巷18號10F', NULL, '新北市新莊區立信三街12巷18號10F', '新北市新莊區立信三街12巷18號10F',
    NULL, 'B2B', '蔡Samantha', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W05', NULL, NULL, '0920-732237', NULL,
    '臺北市大度路三段299號10樓之一', NULL, '臺北市大度路三段299號10樓之一', '臺北市大度路三段299號10樓之一',
    NULL, 'B2B', NULL, '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W06', '高千惠', NULL, '0920-090299', NULL,
    '臺北市士林區延平北路6段116巷15弄5號1樓', NULL, '臺北市士林區延平北路6段116巷15弄5號1樓', '臺北市士林區延平北路6段116巷15弄5號1樓',
    NULL, 'B2B', '高千惠', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W066076', NULL, NULL, '0932952308', NULL,
    '臺北市內湖區內湖路一段91巷17號3樓之五', NULL, '臺北市內湖區內湖路一段91巷17號3樓之五', '臺北市內湖區內湖路一段91巷17號3樓之五',
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W066077', NULL, NULL, '0927397910', NULL,
    '新北市新莊區新泰路419號7樓之2', '242.0', '新北市新莊區新泰路419號7樓之2', '新北市新莊區新泰路419號7樓之2',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W066078', '碩于企業有限公司', NULL, '0931686586', NULL,
    '新北市新莊區明中街36號7樓', '242.0', '新北市新莊區明中街36號7樓', '新北市新莊區明中街36號7樓',
    '16035342', 'B2B', '碩于企業有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W066079', NULL, NULL, NULL, NULL,
    '新北市三重區五華街55巷57號', NULL, '新北市三重區五華街55巷57號', '新北市三重區五華街55巷57號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W066080', '台南市政府', NULL, NULL, NULL,
    '臺南市北區公園路591之46號8樓之二', '704.0', '臺南市北區公園路591之46號8樓之二', '臺南市北區公園路591之46號8樓之二',
    '69108505', 'B2B', '台南市政府', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W07', '捐贈發票', NULL, '0908-173650', NULL,
    '臺北市社中街210巷9弄15號', NULL, '臺北市社中街210巷9弄15號', '捐贈發票社福團體愛心碼: 2320',
    NULL, 'B2B', '捐贈發票', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W08', '郭鐿瑩', NULL, '0953-372255', NULL,
    '臺北市信義區吳興街260巷19弄14號8樓', NULL, '臺北市信義區吳興街260巷19弄14號8樓', '臺北市信義區吳興街260巷19弄14號8樓',
    NULL, 'B2B', '郭鐿瑩', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W09', '沈原民', NULL, '0928-117986', NULL,
    '臺中市大甲區順天路260巷9號', NULL, '臺中市大甲區順天路260巷9號', '臺中市大甲區順天路260巷9號',
    NULL, 'B2B', '沈原民', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W10', '吳佩儒', NULL, '0921-934011', NULL,
    '新竹縣竹北市福竹街120號10樓', NULL, '新竹縣竹北市福竹街120號10樓', '新竹縣竹北市福竹街120號10樓',
    NULL, 'B2B', '吳佩儒', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W11', '李世源', NULL, '0921-281283', NULL,
    '臺南市中西區西門路二段351號11樓', NULL, '臺南市中西區西門路二段351號11樓', '臺南市中西區西門路二段351號11樓',
    NULL, 'B2B', '李世源', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W12', '潘怡沁(農會小舖)', NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', '潘怡沁(農會小舖)', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W13', '陳雅燕', NULL, '0928-097337', NULL,
    '新北市新莊區中華路二段57號', NULL, '新北市新莊區中華路二段57號', '新北市新莊區中華路二段57號',
    NULL, 'B2B', '陳雅燕', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W14', '林翊綺', NULL, '0932-956646', NULL,
    '臺北市士林區承德路四段280號5樓', NULL, '臺北市士林區承德路四段280號5樓', '臺北市士林區承德路四段280號5樓',
    NULL, 'B2B', '林翊綺', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W15', '詹家佳', NULL, '0937-970063', NULL,
    '臺北市北投區石牌路一段139號(石牌國中)', NULL, '臺北市北投區石牌路一段139號(石牌國中)', '臺北市北投區石牌路一段139號(石牌國中)',
    NULL, 'B2B', '詹家佳', '31', '貨運', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W16', '傘下有仁-黎小蘭', NULL, '0422773288', NULL,
    '台中市大里區工業二路62號1樓', NULL, '台中市大里區工業二路62號1樓', '台中市大里區工業二路62號1樓',
    '8379-0775', 'B2B', '傘下有仁-黎小蘭', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W202501', '吳宥儒', NULL, NULL, NULL,
    '台南市白河區關嶺里南寮45號', NULL, '台南市白河區關嶺里南寮45號', '台南市白河區關嶺里南寮45號',
    NULL, 'B2B', '吳宥儒', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W24010', '陳建銘', NULL, '0935787539', NULL,
    '台北市士林區基河路248號一樓', NULL, '台北市士林區基河路248號一樓', '台北市士林區基河路248號一樓',
    NULL, 'B2B', '陳建銘', '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W24011', NULL, NULL, '0935696528', NULL,
    '台北市八德路二段283號', NULL, '台北市八德路二段283號', '台北市八德路二段283號',
    NULL, 'B2B', NULL, '31', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W24012', NULL, NULL, '0955945527', NULL,
    '105台北市松山區三民路107巷33號', NULL, '105台北市松山區三民路107巷33號', '105台北市松山區三民路107巷33號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'W24013', NULL, NULL, '0933506906', NULL,
    '台北市中山區南京東路三段223巷8號3樓', NULL, '台北市中山區南京東路三段223巷8號3樓', '台北市中山區南京東路三段223巷8號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB1', '純宜 陳', NULL, '933386288', NULL,
    NULL, NULL, '806高雄市前鎮區鄭和南路426號3樓之二', '806高雄市前鎮區鄭和南路426號3樓之二',
    NULL, 'B2B', '純宜 陳', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB2', '何孟蓁', NULL, '928656908', NULL,
    NULL, NULL, '241新北市三重區後竹圍街119號2樓', '241新北市三重區後竹圍街119號2樓',
    NULL, 'B2B', '何孟蓁', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB3', '宋月梅', NULL, '936946986', NULL,
    NULL, NULL, '244新北市林口區民富街99號13樓之2', '244新北市林口區民富街99號13樓之2',
    NULL, 'B2B', '宋月梅', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB4', '曾善瑛', NULL, '928771776', NULL,
    NULL, NULL, '220新北市板橋區莊敬路56號16樓', '220新北市板橋區莊敬路56號16樓',
    NULL, 'B2B', '曾善瑛', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB5', '孫嘉文', NULL, '955649901', NULL,
    NULL, NULL, '112臺北市北投區石牌路二段357巷7號12樓', '112臺北市北投區石牌路二段357巷7號12樓',
    NULL, 'B2B', '孫嘉文', '31', NULL, NULL,
    category_other, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'WEB6', NULL, NULL, '932585008', NULL,
    NULL, '507.0', '彰化縣線西鄉線西村中央路二段788巷102號', '彰化縣線西鄉線西村中央路二段788巷102號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00001', NULL, NULL, '912596868', NULL,
    NULL, NULL, '台北市北投區明德路9-2號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000010', NULL, NULL, NULL, NULL,
    '新竹市東區光復路一段89巷88號', NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000011', NULL, NULL, NULL, NULL,
    '新竹市東區光復路一段89巷88號', NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000012', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000013', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000014', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000015', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000016', '鄧宇誠', NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', '鄧宇誠', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000017', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000018', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000019', '劉杰翰', NULL, NULL, NULL,
    NULL, NULL, '新竹市東區光復路一段89巷88號', NULL,
    NULL, 'B2B', '劉杰翰', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00002', NULL, NULL, '912801997', NULL,
    NULL, NULL, '台北市大安區忠孝東路4段270號17樓', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000020', NULL, NULL, NULL, NULL,
    NULL, NULL, '新竹市光復路一段89巷88號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000021', '秀梅', NULL, '953583669', NULL,
    NULL, NULL, '台北市龍江路342巷11號3樓', NULL,
    NULL, 'B2B', '秀梅', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000022', '賴惠敏', NULL, '911794928', NULL,
    NULL, NULL, '新北市鶯歌區宏德新村77號', NULL,
    NULL, 'B2B', '賴惠敏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000024', NULL, NULL, '02-26825278', NULL,
    '新北市板橋區大觀路三段220巷16號5樓', NULL, '新北市板橋區大觀路三段220巷16號5樓', '新北市板橋區大觀路三段220巷16號5樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000025', '邱月娥', NULL, NULL, NULL,
    '東興汽修廠', NULL, '台東縣東河鄉新昌村南八里25號-2', '東興汽修廠',
    NULL, 'B2B', '邱月娥', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000026', '余嘉璋', NULL, NULL, NULL,
    '高雄市梓官區大舍北路46巷8-4號', NULL, '高雄市梓官區大舍北路46巷8-4號', '高雄市梓官區大舍北路46巷8-4號',
    NULL, 'B2B', '余嘉璋', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p000027', '吳富銀', NULL, NULL, NULL,
    NULL, NULL, '台東縣關山鎮崁頂103號', NULL,
    NULL, 'B2B', '吳富銀', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00003', NULL, NULL, NULL, NULL,
    '台北市羅斯福路2段100號23樓', NULL, '台北市羅斯福路2段100號23樓', '台北市羅斯福路2段100號23樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00006', '櫞彩有限公司', NULL, '02-22281360', NULL,
    '新北市中和區連城路411號1樓', NULL, '新北市中和區連城路411號1樓', '新北市中和區連城路411號1樓',
    '79999127', 'B2B', '櫞彩有限公司', '31', '物流', NULL,
    category_buyout, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00007', NULL, NULL, NULL, NULL,
    NULL, NULL, '新北市林口區民有街152號', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'p00008', NULL, NULL, NULL, NULL,
    '新北市中和區中正路138號9樓之1', NULL, '新北市中和區中正路138號9樓之1', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    't000027', '育誠蛋品有限公司', NULL, NULL, NULL,
    '台中市北區漢陽街59號', NULL, '台中市北區漢陽街59號', '台中市北區漢陽街59號',
    '16889381', 'B2B', '育誠蛋品有限公司', '31', '物流', NULL,
    category_community, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w0066071', '陳謹怡', NULL, '928759543', NULL,
    NULL, NULL, '高雄市前金區中正四路230號', NULL,
    NULL, 'B2B', '陳謹怡', '31', '宅配', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w0066073', '吳昌儒', NULL, '921127272', NULL,
    NULL, NULL, '臺北市士林區德行東路253號3樓', NULL,
    NULL, 'B2B', '吳昌儒', '31', '物流', NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w0066074', '毅嘉科技股份有限公司', NULL, NULL, NULL,
    '桃園市龜山區華亞二路268號', NULL, '桃園市龜山區華亞二路268號', '桃園市',
    '23588039', 'B2B', '毅嘉科技股份有限公司', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w066075', '陳宛伶', NULL, '978782267', NULL,
    NULL, NULL, '臺中市梧棲區中央路２段297巷之2巷20號5樓之2', NULL,
    NULL, 'B2B', '陳宛伶', '31', NULL, NULL,
    category_retail, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w066076', '楊子由', NULL, NULL, NULL,
    '臺北市北投區天母西路120巷39號22A', '112.0', '臺北市北投區天母西路120巷39號22A', '臺北市北投區天母西路120巷39號22A',
    NULL, 'None', '楊子由', '5', '物流', NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w066077', NULL, NULL, '04-2202-5600', NULL,
    '臺中市北區中清路一段101號', '404.0', '臺中市北區中清路一段101號', '臺中市北區中清路一段101號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w066078', '蘇毓珺', NULL, '02-2436-5197', NULL,
    '基隆市中山區復興路259巷29-1號4樓', '203.0', '基隆市中山區復興路259巷29-1號4樓', '基隆市中山區復興路259巷29-1號4樓',
    NULL, 'B2B', '蘇毓珺', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24001', '張力云', NULL, NULL, NULL,
    '112 台北市北投區大興街23巷28號2樓', NULL, '112 台北市北投區大興街23巷28號2樓', '112 台北市北投區大興街23巷28號2樓',
    NULL, 'B2B', '張力云', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24002', '鄭鳳傑', NULL, '0933027657', NULL,
    '台北市文山區秀明路二段92巷10號1樓', NULL, '台北市文山區秀明路二段92巷10號1樓', '台北市文山區秀明路二段92巷10號1樓',
    NULL, 'B2B', '鄭鳳傑', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24003', NULL, NULL, NULL, NULL,
    '台北市大安區永康街23巷43號3樓', NULL, '台北市大安區永康街23巷43號3樓', '台北市大安區永康街23巷43號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24004', NULL, NULL, NULL, NULL,
    '新北市三重區仁義街285號7樓', NULL, '新北市三重區仁義街285號7樓', '新北市三重區仁義街285號7樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24005', NULL, NULL, '0933215817', NULL,
    '新北市板橋區莊敬路8號14樓', NULL, '新北市板橋區莊敬路8號14樓', '新北市板橋區莊敬路8號14樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24006', NULL, NULL, NULL, NULL,
    '台北市大安區樂利路42巷2號2樓之一', NULL, '台北市大安區樂利路42巷2號2樓之一', '台北市大安區樂利路42巷2號2樓之一',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24007', NULL, NULL, '0928260765', NULL,
    '新北市新莊區瓊林路瓊英巷8弄11號', NULL, '新北市新莊區瓊林路瓊英巷8弄11號', '新北市新莊區瓊林路瓊英巷8弄11號',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24008', NULL, NULL, '0937129071', NULL,
    '台灣新北市新莊區中正路649-3號10樓', NULL, '台灣新北市新莊區中正路649-3號10樓', '台灣新北市新莊區中正路649-3號10樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24009', NULL, NULL, '0976388601', NULL,
    '新北市永和區竹林路42巷13號3樓', NULL, '新北市永和區竹林路42巷13號3樓', '新北市永和區竹林路42巷13號3樓',
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w24010', '黃瑞琴', NULL, '0989368314', NULL,
    '苗栗縣頭份市仁愛里仁愛路5號10樓', NULL, '苗栗縣頭份市仁愛里仁愛路5號10樓', '苗栗縣頭份市仁愛里仁愛路5號10樓',
    NULL, 'B2B', '黃瑞琴', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    'w25001', '林俊宏', NULL, '0932019463', NULL,
    '新北市文化路一段309之9號8樓', NULL, '新北市文化路一段309之9號8樓', '新北市文化路一段309之9號8樓',
    NULL, 'B2B', '林俊宏', '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

  INSERT INTO customers (
    customer_code, company_name, contact_name, phone, email,
    company_address, company_zip_code, delivery_address, invoice_address,
    tax_id, invoice_type, invoice_title, payment_due_day, shipping_method, website_url,
    category_id, status
  ) VALUES (
    '江珮璇', NULL, NULL, NULL, NULL,
    NULL, NULL, '苗栗縣頭份市中央路342號5F', NULL,
    NULL, 'B2B', NULL, '31', NULL, NULL,
    category_general, 'active'
  ) ON CONFLICT (customer_code) DO NOTHING;

END $$;

-- 匯入完成：成功 1271 筆，失敗 0 筆
SELECT COUNT(*) as total_customers FROM customers;
