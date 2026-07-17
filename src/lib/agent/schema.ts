export const schemaStr = `
# Northwind Database Schema

This database represents a sales and inventory system for a company called Northwind.

## Tables

### categories
- \`category_id\` (smallint): Primary Key
- \`category_name\` (varchar): Name of the category (e.g., Beverages, Condiments)
- \`description\` (text): Description of the category

### customers
- \`customer_id\` (varchar(5)): Primary Key
- \`company_name\` (varchar): Name of the customer's company
- \`contact_name\` (varchar): Name of the contact person
- \`contact_title\` (varchar): Title of the contact person
- \`address\`, \`city\`, \`region\`, \`postal_code\`, \`country\`, \`phone\`, \`fax\`: Contact details

### employees
- \`employee_id\` (smallint): Primary Key
- \`last_name\` (varchar): Employee's last name
- \`first_name\` (varchar): Employee's first name
- \`title\` (varchar): Job title (e.g., Sales Representative, Sales Manager)
- \`title_of_courtesy\`, \`birth_date\`, \`hire_date\`, \`address\`, \`city\`, \`region\`, \`postal_code\`, \`country\`, \`home_phone\`, \`extension\`, \`notes\`: Employee details
- \`reports_to\` (smallint): ID of the manager this employee reports to (self-referencing to employee_id)

### shippers
- \`shipper_id\` (smallint): Primary Key
- \`company_name\` (varchar): Name of the shipping company
- \`phone\` (varchar): Contact phone number

### suppliers
- \`supplier_id\` (smallint): Primary Key
- \`company_name\` (varchar): Name of the supplier company
- \`contact_name\`, \`contact_title\`, \`address\`, \`city\`, \`region\`, \`postal_code\`, \`country\`, \`phone\`, \`fax\`, \`homepage\`: Supplier contact details

### products
- \`product_id\` (smallint): Primary Key
- \`product_name\` (varchar): Name of the product
- \`supplier_id\` (smallint): Foreign Key referencing \`suppliers(supplier_id)\`
- \`category_id\` (smallint): Foreign Key referencing \`categories(category_id)\`
- \`quantity_per_unit\` (varchar): Description of unit size
- \`unit_price\` (real): Price per unit
- \`units_in_stock\` (smallint): Number of units currently in stock
- \`units_on_order\` (smallint): Number of units currently on order
- \`reorder_level\` (smallint): Minimum stock level before reordering
- \`discontinued\` (integer): 1 if discontinued, 0 if active

### orders
- \`order_id\` (smallint): Primary Key
- \`customer_id\` (varchar(5)): Foreign Key referencing \`customers(customer_id)\`
- \`employee_id\` (smallint): Foreign Key referencing \`employees(employee_id)\`
- \`order_date\` (date): Date the order was placed
- \`required_date\` (date): Date the order is required
- \`shipped_date\` (date): Date the order was shipped
- \`ship_via\` (smallint): Foreign Key referencing \`shippers(shipper_id)\`
- \`freight\` (real): Cost of freight
- \`ship_name\`, \`ship_address\`, \`ship_city\`, \`ship_region\`, \`ship_postal_code\`, \`ship_country\`: Shipping details

### order_details
- \`order_id\` (smallint): Foreign Key referencing \`orders(order_id)\`
- \`product_id\` (smallint): Foreign Key referencing \`products(product_id)\`
- \`unit_price\` (real): Price per unit at the time of order
- \`quantity\` (smallint): Number of units ordered
- \`discount\` (real): Discount applied
- Primary Key is (\`order_id\`, \`product_id\`)

## Relationships
- \`products.category_id\` -> \`categories.category_id\`
- \`products.supplier_id\` -> \`suppliers.supplier_id\`
- \`orders.customer_id\` -> \`customers.customer_id\`
- \`orders.employee_id\` -> \`employees.employee_id\`
- \`orders.ship_via\` -> \`shippers.shipper_id\`
- \`order_details.order_id\` -> \`orders.order_id\`
- \`order_details.product_id\` -> \`products.product_id\`
`;
