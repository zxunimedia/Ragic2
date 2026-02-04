export interface Employee {
  id: string;
  name: string;
  role: string;
}

export interface StaffMember {
  id?: string;
  employee_id: string;
  name: string;
  english_name: string;
  id_number: string;
  hire_date: string;
  leave_date: string;
  gender: string;
  birth_date: string;
  registered_address: string;
  contact_address: string;
  phone: string;
  mobile: string;
  email: string;
  department: string;
  title: string;
  bank_account: string;
  notes: string;
  status: string;
}

export interface FieldVisitRecord {
  id?: string;
  farmer_name: string;
  phone: string;
  address: string;
  certificate_type: string;
  certificate_year: number;
  visit_purposes: string[];
  visit_date: string;
  inspector_id: string;
  other_personnel: string;
  motivations: string[];
  motivation_note: string;
  location_map: string;
  inspection_result: string;
  report_pdf: string;
  certificate_status: string;
  created_at?: string;
}

export interface InspectionDetail {
  id?: string;
  visit_id?: string;
  category: string;
  item_name: string;
  result: string;
  notes: string;
  photos: string[];
}

export interface Warehouse {
  id?: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_type: string;
  address: string;
  manager: string;
  phone: string;
  notes: string;
  status: string;
}

export interface StockAllocation {
  id?: string;
  doc_number: string;
  transfer_date: string;
  receive_date: string;
  from_warehouse: string;
  to_warehouse: string;
  transfer_person: string;
  receive_person: string;
  transport_method: string;
  total_amount: number;
  notes: string;
  status: string;
}

export interface StockAllocationItem {
  id?: string;
  allocation_id?: string;
  product_id: string;
  product_name: string;
  batch_number: string;
  unit: string;
  transfer_qty: number;
  receive_qty: number;
  unit_price: number;
  amount: number;
  notes: string;
}

export interface StockTake {
  id?: string;
  doc_number: string;
  take_date: string;
  take_time: string;
  warehouse: string;
  take_person: string;
  total_amount: number;
  is_closed: boolean;
  notes: string;
}

export interface StockTakeItem {
  id?: string;
  take_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  book_qty: number;
  actual_qty: number;
  diff_qty: number;
  diff_reason: string;
  batch_number: string;
  notes: string;
}

export interface StockAdjustment {
  id?: string;
  doc_number: string;
  adjust_date: string;
  warehouse: string;
  adjust_reason: string;
  employee_id: string;
  employee_name: string;
  notes: string;
}

export interface StockAdjustmentItem {
  id?: string;
  adjustment_id?: string;
  product_id: string;
  product_name: string;
  qty: number;
  batch_number: string;
  notes: string;
}


export interface PurchaseOrder {
  id?: string;
  doc_number: string;
  order_date: string;
  supplier_id: string;
  supplier_name: string;
  supplier_order_no: string;
  employee_id: string;
  employee_name: string;
  purchase_method: string;
  delivery_address: string;
  payment_method: string;
  warehouse_id: string;
  warehouse_name: string;
  account_month: string;
  tax_type: string;
  po_no: string;
  discount: number;
  net_amount: number;
  currency: string;
  tax_amount: number;
  exchange_rate: number;
  total_amount: number;
  purchase_order_ref: string;
  notes: string;
  status: string;
}

export interface PurchaseOrderItem {
  id?: string;
  purchase_order_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  qty: number;
  unit_price: number;
  discount_percent: number;
  amount: number;
  batch_number: string;
  expiry_date: string;
  current_stock: number;
  notes: string;
}


export interface SalesOrder {
  id?: string;
  doc_number: string;
  order_date: string;
  ship_date: string;
  customer_id: string;
  customer_name?: string;
  employee_id: string;
  employee_name?: string;
  shipping_method: string;
  ref_order_no: string;
  delivery_address: string;
  warehouse_id: string;
  warehouse_name?: string;
  account_month: string;
  collection_method: string;
  currency: string;
  discount: number;
  tax_type: string;
  net_amount: number;
  tax_amount: number;
  exchange_rate: number;
  total_amount: number;
  receivable_balance: number;
  sales_order_ref: string;
  discount_rate: number;
  discount_amount: number;
  notes: string;
  status: string;
  created_at?: string;
  reconciliation_status?: string;
  reconciled_at?: string;
  reconciled_by?: string;
  reconciliation_notes?: string;
}

export interface SalesOrderItem {
  id?: string;
  sales_order_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  qty: number;
  unit_price: number;
  discount_percent: number;
  discount: number;
  amount: number;
  batch_number: string;
  label_number: string;
  notes: string;
}

export interface ReturnOrder {
  id?: string;
  doc_number: string;
  return_date: string;
  return_type: string;
  customer_id: string;
  supplier_id: string;
  original_doc_number: string;
  employee_id: string;
  warehouse_id: string;
  return_reason: string;
  account_month: string;
  tax_type: string;
  discount: number;
  net_amount: number;
  tax_amount: number;
  delivery_address: string;
  payment_method: string;
  total_amount: number;
  notes: string;
  status: string;
  created_at?: string;
  customer_name?: string;
  supplier_name?: string;
  employee_name?: string;
  warehouse_name?: string;
}

export interface ReturnOrderItem {
  id?: string;
  return_order_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  qty: number;
  unit_price: number;
  amount: number;
  batch_number: string;
  return_reason: string;
  notes: string;
}

export interface Product {
  id?: string;
  code: string;
  name: string;
  spec: string;
  barcode: string;
  unit: string;
  supplier_id: string;
  category_id: string;
  product_type: string;
  product_attribute: string;
  model: string;
  batch_no2: string;
  purchase_price: number;
  wholesale_price: number;
  selling_price: number;
  list_price: number;
  cost_price: number;
  retail_price: number;
  standard_cost: number;
  stock_qty: number;
  total_stock: number;
  avg_cost: number;
  price_list: Array<{name: string; price: number}>;
  discount_rate: number;
  origin: string;
  notes: string;
  brand: string;
  color: string;
  certification: string;
  stop_selling: boolean;
  stop_purchase: boolean;
  tax_exempt: boolean;
  batch_required: boolean;
  is_virtual: boolean;
  image_url: string;
  status: string;
}

export interface Inventory {
  id?: string;
  inventory_id: string;
  warehouse_id: string;
  product_id: string;
  batch_number: string;
  expiry_date: string;
  qty: number;
  avg_cost: number;
  last_update: string;
}

export interface BOMHeader {
  id?: string;
  bom_id: string;
  bom_date: string;
  finished_product_id: string;
  finished_product_name: string;
  finished_batch_number: string;
  finished_qty: number;
  finished_unit: string;
  warehouse_id: string;
  employee_id: string;
  expiry_date: string;
  notes: string;
  status: string;
  created_at?: string;
}

export interface BOMItem {
  id?: string;
  bom_header_id?: string;
  material_product_id: string;
  material_product_name: string;
  material_batch_number: string;
  material_unit: string;
  usage_qty: number;
  total_qty: number;
  notes: string;
}

export interface ProductLabel {
  id?: string;
  label_id: string;
  bom_id: string;
  product_id: string;
  batch_number: string;
  expiry_date: string;
  print_date: string;
  qty: number;
  label_content: Record<string, unknown>;
  status: string;
  created_at?: string;
}

export interface LabelImport {
  id?: string;
  import_id: string;
  import_date: string;
  product_id: string;
  product_name: string;
  batch_number: string;
  expiry_date: string;
  certification_type: string;
  certification_number: string;
  tax_rate: number;
  origin: string;
  spec: string;
  net_weight: string;
  qr_code_data: Record<string, unknown>;
  qr_code_image: string;
  label_template: string;
  print_qty: number;
  notes: string;
  status: string;
  created_at?: string;
}

export interface PackagingRecord {
  id?: string;
  record_id: string;
  record_date: string;
  purchase_batch: string;
  product_id: string;
  product_name: string;
  producer: string;
  material_weight: number;
  waste_weight: number;
  completed_packs: number;
  completed_kg: number;
  balance_kg: number;
  bag_number: string;
  bag_received: number;
  bag_used: number;
  bag_waste: number;
  labels_used: number;
  disposal_method: string;
  disposal_note: string;
  inspector: string;
  registrar: string;
  warehouse_id: string;
  notes: string;
  created_at?: string;
}


export interface LabelTemplate {
  id?: string;
  template_id: string;
  template_name: string;
  template_type: string;
  label_width: number;
  label_height: number;
  layout_config: LabelLayoutConfig;
  preview_image: string;
  is_default: boolean;
  status: string;
  created_at?: string;
}

export interface LabelLayoutConfig {
  fields: LabelField[];
  logo_url?: string;
  qr_position?: { x: number; y: number };
  barcode_position?: { x: number; y: number };
}

export interface LabelField {
  id: string;
  name: string;
  value: string;
  x: number;
  y: number;
  fontSize: number;
  fontWeight: string;
  visible: boolean;
}
