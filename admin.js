// ======================================
// FITZONE - ระบบจัดการหลังบ้าน
// ======================================

// ข้อมูลสินค้าเริ่มต้น
const defaultProducts = [
  {id:"p1",name:"ดัมเบลหุ้มยาง 5 KG",category:"อุปกรณ์เวทเทรนนิ่ง",price:590,oldPrice:690,stock:12,image:"dumbbell.jpg",description:"ดัมเบลสำหรับฝึกกล้ามเนื้อ ใช้งานได้ทั้งที่บ้านและฟิตเนส"},
  {id:"p2",name:"เสื่อโยคะกันลื่น",category:"อุปกรณ์ออกกำลังกาย",price:390,oldPrice:490,stock:20,image:"yoga-mat.jpg",description:"เสื่อออกกำลังกายพื้นผิวช่วยยึดเกาะ เหมาะกับโยคะและยืดเหยียด"},
  {id:"p3",name:"ยางยืดออกกำลังกาย",category:"อุปกรณ์ออกกำลังกาย",price:190,oldPrice:0,stock:35,image:"resistance-band.jpg",description:"อุปกรณ์ฝึกแรงต้านขนาดกะทัดรัด พกพาสะดวก"},
  {id:"p4",name:"ขวดน้ำกีฬา 1 ลิตร",category:"อุปกรณ์เสริม",price:250,oldPrice:0,stock:18,image:"water-bottle.jpg",description:"ขวดน้ำสำหรับพกไปออกกำลังกาย"},
  {id:"p5",name:"ครีเอทีน โมโนไฮเดรต",category:"ผลิตภัณฑ์เสริมอาหาร",price:790,oldPrice:890,stock:8,image:"creatine.jpg",description:"ครีเอทีนชนิดผง โปรดอ่านฉลากและวิธีใช้ก่อนรับประทาน"},
  {id:"p6",name:"ลูกกลิ้งบริหารหน้าท้อง",category:"อุปกรณ์เวทเทรนนิ่ง",price:320,oldPrice:390,stock:15,image:"ab-wheel.jpg",description:"อุปกรณ์ฝึกกล้ามเนื้อแกนกลางลำตัว"}
];

// อ่านข้อมูลจาก LocalStorage
function readData(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch (error) {
    console.error("ไม่สามารถอ่านข้อมูลได้:", error);
    return fallback;
  }
}

// กำหนดข้อมูลเริ่มต้น
let products = readData("fitzone_products", defaultProducts);

// เปลี่ยนโปรตีนที่บันทึกไว้เดิมให้เป็นครีเอทีน
products.forEach(p => {
  if (p.id === "p5" && p.name.startsWith("โปรตีนจากพืช"))
    Object.assign(p, {name:"ครีเอทีน โมโนไฮเดรต", image:"creatine.jpg", description:"ครีเอทีนชนิดผง โปรดอ่านฉลากและวิธีใช้ก่อนรับประทาน"});
});

// เติมรูปให้สินค้าเดิมที่บันทึกไว้ใน LocalStorage แต่ยังไม่มีรูป
const productImages = {p1:"dumbbell.jpg",p2:"yoga-mat.jpg",p3:"resistance-band.jpg",p4:"water-bottle.jpg",p6:"ab-wheel.jpg"};
products.forEach(p => {
  if (!p.image && productImages[p.id]) p.image = productImages[p.id];
});

let categories = readData("fitzone_categories", [
  "อุปกรณ์ออกกำลังกาย",
  "อุปกรณ์เวทเทรนนิ่ง",
  "อุปกรณ์เสริม",
  "ผลิตภัณฑ์เสริมอาหาร"
]);

let orders = readData("fitzone_orders", []);

// บันทึกข้อมูลลง LocalStorage
function saveData() {
  localStorage.setItem("fitzone_products", JSON.stringify(products));
  localStorage.setItem("fitzone_categories", JSON.stringify(categories));
  localStorage.setItem("fitzone_orders", JSON.stringify(orders));
}

// ป้องกันการแสดงข้อความเป็น HTML
function safeText(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// แปลงตัวเลขเป็นรูปแบบเงินบาท
function formatMoney(number) {
  return Number(number || 0).toLocaleString("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0
  });
}

// สร้างรหัสสินค้า
function createProductId() {
  return "P" + Date.now();
}

const $ = id => document.getElementById(id);
const productForm = $("productForm");
const field = name => productForm.elements.namedItem(name);
const statuses = ["รอตรวจสอบ", "กำลังจัดเตรียม", "กำลังจัดส่ง", "สำเร็จ", "ยกเลิก"];

// วาดข้อมูลทั้งหน้าใหม่
function render() {
  $("statProducts").textContent = products.length;
  $("statCategories").textContent = categories.length;
  $("statOrders").textContent = orders.length;

  const selected = $("productCategory").value;
  $("productCategory").innerHTML = categories.map(c => `<option value="${safeText(c)}">${safeText(c)}</option>`).join("");
  if (categories.includes(selected)) $("productCategory").value = selected;

  $("adminCategoryList").innerHTML = categories.map((c, i) =>
    `<span class="admin-category">${safeText(c)}<button type="button" data-delete-category="${i}">ลบ</button></span>`).join("");

  $("adminProductRows").innerHTML = products.map(p => `
    <tr>
      <td><div class="table-product">${p.image ? `<img src="${safeText(p.image)}" alt="">` : "🏋️"}<strong>${safeText(p.name)}</strong></div></td>
      <td>${safeText(p.category)}</td>
      <td>${formatMoney(p.price)}</td>
      <td>${safeText(p.stock)}</td>
      <td><div class="table-actions">
        <button type="button" data-edit="${safeText(p.id)}">แก้ไข</button>
        <button type="button" class="delete-action" data-delete="${safeText(p.id)}">ลบ</button>
      </div></td>
    </tr>`).join("");

  $("adminOrderRows").innerHTML = orders.length ? orders.map(o => `
    <tr>
      <td>${safeText(o.id)}</td>
      <td>${safeText(o.name)}</td>
      <td>${formatMoney(o.total)}</td>
      <td><select class="status-select" data-status="${safeText(o.id)}">
        ${statuses.map(s => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
      </select></td>
      <td><div class="table-actions"><button type="button" data-view="${safeText(o.id)}">ดูรายละเอียด</button></div></td>
    </tr>`).join("") : `<tr><td colspan="5" style="text-align:center">ยังไม่มีรายการสั่งซื้อ</td></tr>`;
}

// ล้างฟอร์มกลับเป็นโหมดเพิ่มสินค้า
function resetForm() {
  productForm.reset();
  field("id").value = "";
  $("productFormTitle").textContent = "เพิ่มสินค้าใหม่";
}

// เพิ่มหรือแก้ไขสินค้า
productForm.addEventListener("submit", event => {
  event.preventDefault();
  const id = field("id").value;
  const product = {
    id: id || "P" + Date.now(),
    name: field("name").value.trim(),
    category: field("category").value,
    price: Number(field("price").value),
    oldPrice: Number(field("oldPrice").value) || 0,
    stock: Number(field("stock").value),
    image: field("image").value.trim(),
    description: field("description").value.trim()
  };
  if (!product.name) return alert("กรุณากรอกชื่อสินค้า");

  const index = products.findIndex(p => p.id === id);
  if (index >= 0) products[index] = product;
  else products.push(product);

  saveData();
  resetForm();
  render();
  alert("บันทึกสินค้าเรียบร้อย");
});

$("resetProductForm").addEventListener("click", resetForm);

// เพิ่มหมวดหมู่
$("categoryForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = event.target.elements.categoryName.value.trim();
  if (!name) return;
  if (categories.includes(name)) return alert("มีหมวดหมู่นี้อยู่แล้ว");
  categories.push(name);
  saveData();
  event.target.reset();
  render();
});

// ปุ่มในรายการ (ลบหมวดหมู่ แก้ไข ลบสินค้า ดูคำสั่งซื้อ)
document.addEventListener("click", event => {
  const data = event.target.dataset;

  if (data.deleteCategory !== undefined) {
    const name = categories[data.deleteCategory];
    if (products.some(p => p.category === name)) return alert("ยังมีสินค้าอยู่ในหมวดหมู่นี้");
    if (!confirm("ต้องการลบหมวดหมู่นี้หรือไม่?")) return;
    categories = categories.filter(c => c !== name);
    saveData();
    render();
  }

  if (data.edit) {
    const product = products.find(p => p.id === data.edit);
    ["id", "name", "category", "price", "oldPrice", "stock", "image", "description"]
      .forEach(key => field(key).value = product[key] ?? "");
    $("productFormTitle").textContent = "แก้ไขสินค้า";
    productForm.scrollIntoView({ behavior: "smooth" });
  }

  if (data.delete) {
    if (!confirm("ต้องการลบสินค้านี้หรือไม่?")) return;
    products = products.filter(p => p.id !== data.delete);
    const cart = readData("fitzone_cart", []).filter(item => item.id !== data.delete);
    localStorage.setItem("fitzone_cart", JSON.stringify(cart));
    saveData();
    resetForm();
    render();
  }

  if (data.view) {
    const o = orders.find(item => item.id === data.view);
    const items = o.items.map(i => `${i.name} x ${i.quantity} = ${formatMoney(i.price * i.quantity)}`).join("\n");
    alert(`เลขที่: ${o.id}\nผู้รับ: ${o.name}\nโทร: ${o.phone}\nที่อยู่: ${o.address}\n\n${items}\n\nยอดรวม: ${formatMoney(o.total)}\nหมายเหตุ: ${o.note || "-"}`);
  }
});

// เปลี่ยนสถานะคำสั่งซื้อ
document.addEventListener("change", event => {
  const order = orders.find(o => o.id === event.target.dataset.status);
  if (!order) return;
  order.status = event.target.value;
  saveData();
});

render();
