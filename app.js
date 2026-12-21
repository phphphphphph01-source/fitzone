// =========================
// FITZONE - JavaScript หน้าร้าน
// =========================

// รายการสินค้าเริ่มต้นสำหรับทดลองใช้งาน
const starterProducts = [
  {id:"p1",name:"ดัมเบลหุ้มยาง 5 KG",category:"อุปกรณ์เวทเทรนนิ่ง",price:590,oldPrice:690,stock:12,image:"dumbbell.jpg",description:"ดัมเบลสำหรับฝึกกล้ามเนื้อ ใช้งานได้ทั้งที่บ้านและฟิตเนส"},
  {id:"p2",name:"เสื่อโยคะกันลื่น",category:"อุปกรณ์ออกกำลังกาย",price:390,oldPrice:490,stock:20,image:"yoga-mat.jpg",description:"เสื่อออกกำลังกายพื้นผิวช่วยยึดเกาะ เหมาะกับโยคะและยืดเหยียด"},
  {id:"p3",name:"ยางยืดออกกำลังกาย",category:"อุปกรณ์ออกกำลังกาย",price:190,oldPrice:0,stock:35,image:"resistance-band.jpg",description:"อุปกรณ์ฝึกแรงต้านขนาดกะทัดรัด พกพาสะดวก"},
  {id:"p4",name:"ขวดน้ำกีฬา 1 ลิตร",category:"อุปกรณ์เสริม",price:250,oldPrice:0,stock:18,image:"water-bottle.jpg",description:"ขวดน้ำสำหรับพกไปออกกำลังกาย"},
  {id:"p5",name:"ครีเอทีน โมโนไฮเดรต",category:"ผลิตภัณฑ์เสริมอาหาร",price:790,oldPrice:890,stock:8,image:"creatine.jpg",description:"ครีเอทีนชนิดผง โปรดอ่านฉลากและวิธีใช้ก่อนรับประทาน"},
  {id:"p6",name:"ลูกกลิ้งบริหารหน้าท้อง",category:"อุปกรณ์เวทเทรนนิ่ง",price:320,oldPrice:390,stock:15,image:"ab-wheel.jpg",description:"อุปกรณ์ฝึกกล้ามเนื้อแกนกลางลำตัว"}
];

// อ่านข้อมูลจาก LocalStorage หรือใช้ข้อมูลตั้งต้น
function readStore(key, fallback){
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch(error){
    console.warn("อ่านข้อมูลไม่สำเร็จ", error);
    return fallback;
  }
}

let products = readStore("fitzone_products", starterProducts);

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
let categories = readStore("fitzone_categories", [
  "อุปกรณ์ออกกำลังกาย",
  "อุปกรณ์เวทเทรนนิ่ง",
  "อุปกรณ์เสริม",
  "ผลิตภัณฑ์เสริมอาหาร"
]);
let cart = readStore("fitzone_cart", []);

// บันทึกข้อมูลสินค้า หมวดหมู่ และตะกร้าลงเครื่อง
function saveStore(){
  localStorage.setItem("fitzone_products", JSON.stringify(products));
  localStorage.setItem("fitzone_categories", JSON.stringify(categories));
  localStorage.setItem("fitzone_cart", JSON.stringify(cart));
}

// ป้องกันข้อความจากผู้ใช้แสดงเป็น HTML โดยตรง
function escapeHTML(value=""){
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[char]));
}

function money(value){
  return Number(value || 0).toLocaleString("th-TH", {
    style:"currency",
    currency:"THB",
    maximumFractionDigits:0
  });
}

function productImage(product){
  return product.image
    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.hidden=false">`
    : "";
}

// วาดปุ่มหมวดหมู่
let activeCategory = "ทั้งหมด";

function renderCategories(){
  const list = document.getElementById("categoryList");

  list.innerHTML = ["ทั้งหมด", ...categories].map(category =>
    `<button class="category-chip ${activeCategory===category?"active":""}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`
  ).join("");

  list.querySelectorAll("button").forEach(button => {
    button.addEventListener("click",()=>{
      activeCategory = button.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

// แสดงสินค้า พร้อมค้นหา กรอง และเรียงราคา
function renderProducts(){
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const sort = document.getElementById("sortSelect").value;

  let result = products.filter(p =>
    (activeCategory==="ทั้งหมด" || p.category===activeCategory) &&
    (p.name.toLowerCase().includes(search) ||
     p.description.toLowerCase().includes(search))
  );

  if(sort==="low") result.sort((a,b)=>a.price-b.price);
  if(sort==="high") result.sort((a,b)=>b.price-a.price);

  document.getElementById("emptyMessage").hidden = result.length !== 0;

  document.getElementById("productGrid").innerHTML = result.map(p=>`
    <article class="product-card">
      <div class="product-image">
        ${productImage(p)}
        <span class="product-placeholder" ${p.image?"hidden":""}>🏋️</span>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(p.category)}</span>
        <h3>${escapeHTML(p.name)}</h3>
        <p class="product-desc">${escapeHTML(p.description)}</p>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          ${p.oldPrice>p.price?`<span class="old-price">${money(p.oldPrice)}</span>`:""}
        </div>
        <p class="stock">คงเหลือ ${p.stock} ชิ้น</p>
        <button class="add-button" data-add="${escapeHTML(p.id)}" ${p.stock<=0?"disabled":""}>
          ${p.stock<=0?"สินค้าหมด":"+ เพิ่มลงตะกร้า"}
        </button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-add]").forEach(button =>
    button.addEventListener("click",()=>addToCart(button.dataset.add))
  );
}

// เพิ่มสินค้าเข้าไปในตะกร้าและตรวจสอบสต็อก
function addToCart(id){
  const product = products.find(p=>p.id===id);

  if(!product || product.stock<=0)
    return alert("สินค้าหมด");

  const item = cart.find(row=>row.id===id);

  if(item && item.quantity>=product.stock)
    return alert("จำนวนสินค้าในตะกร้าเกินสต็อก");

  if(item) item.quantity++;
  else cart.push({id,quantity:1});

  saveStore();
  renderCart();
  alert("เพิ่มสินค้าลงตะกร้าแล้ว");
}

// แสดงสินค้าในตะกร้า
function renderCart(){
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);

  const total = cart.reduce((sum,item)=>{
    const p=products.find(x=>x.id===item.id);
    return sum+(p?p.price*item.quantity:0);
  },0);

  document.getElementById("cartCount").textContent=count;
  document.getElementById("cartTotal").textContent=money(total);
  document.getElementById("checkoutTotal").textContent=money(total);

  document.getElementById("cartItems").innerHTML = cart.length
    ? cart.map(item=>{
        const p=products.find(x=>x.id===item.id);
        if(!p) return "";

        return `
          <div class="cart-row">
            <div class="cart-thumb">
              ${p.image
                ? `<img src="${escapeHTML(p.image)}" alt="" style="width:100%;height:100%;object-fit:cover">`
                : "🏋️"}
            </div>
            <div>
              <h4>${escapeHTML(p.name)}</h4>
              <small>${money(p.price)}</small>
              <div class="quantity-controls">
                <button data-qty="${p.id}" data-change="-1">−</button>
                <span>${item.quantity}</span>
                <button data-qty="${p.id}" data-change="1">+</button>
              </div>
            </div>
            <button class="remove-button" data-remove="${p.id}">ลบ</button>
          </div>
        `;
      }).join("")
    : `<p class="empty-message">ยังไม่มีสินค้าในตะกร้า</p>`;

  document.querySelectorAll("[data-qty]").forEach(b =>
    b.addEventListener("click",()=>changeQuantity(
      b.dataset.qty,
      Number(b.dataset.change)
    ))
  );

  document.querySelectorAll("[data-remove]").forEach(b =>
    b.addEventListener("click",()=>removeFromCart(b.dataset.remove))
  );
}

function changeQuantity(id,change){
  const item=cart.find(x=>x.id===id);
  const product=products.find(x=>x.id===id);

  if(!item || !product) return;

  const next=item.quantity+change;

  if(next<=0)
    cart=cart.filter(x=>x.id!==id);
  else if(next<=product.stock)
    item.quantity=next;
  else
    alert("สินค้าในสต็อกมีไม่เพียงพอ");

  saveStore();
  renderCart();
}

function removeFromCart(id){
  cart=cart.filter(x=>x.id!==id);
  saveStore();
  renderCart();
}

function openCart(){
  document.getElementById("cartOverlay").classList.add("open");
}

function closeCart(){
  document.getElementById("cartOverlay").classList.remove("open");
}

// เปิดหน้าต่างและตรวจสอบข้อมูลก่อนสั่งซื้อ
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);

document.getElementById("cartOverlay").addEventListener("click",e=>{
  if(e.target.id==="cartOverlay") closeCart();
});

document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length)
    return alert("กรุณาเพิ่มสินค้าลงตะกร้าก่อน");

  closeCart();
  document.getElementById("checkoutModal").classList.add("open");
});

document.getElementById("closeCheckout").addEventListener("click",()=>{
  document.getElementById("checkoutModal").classList.remove("open");
});

// บันทึกคำสั่งซื้อใน LocalStorage และตัดสต็อกตัวอย่าง
document.getElementById("checkoutForm").addEventListener("submit",event=>{
  event.preventDefault();

  const form=new FormData(event.currentTarget);

  const items=cart.map(item=>{
    const p=products.find(x=>x.id===item.id);
    return p
      ? {id:p.id,name:p.name,price:p.price,quantity:item.quantity}
      : null;
  }).filter(Boolean);

  if(!items.length)
    return alert("ไม่พบสินค้าในตะกร้า");

  const total=items.reduce((sum,item)=>
    sum+item.price*item.quantity,0
  );

  const order={
    id:"FZ"+Date.now(),
    name:form.get("name"),
    phone:form.get("phone"),
    address:form.get("address"),
    note:form.get("note"),
    items,
    total,
    status:"รอตรวจสอบ",
    createdAt:new Date().toLocaleString("th-TH")
  };

  const orders=readStore("fitzone_orders",[]);

  orders.unshift(order);
  localStorage.setItem("fitzone_orders",JSON.stringify(orders));

  items.forEach(item=>{
    const p=products.find(x=>x.id===item.id);
    if(p) p.stock=Math.max(0,p.stock-item.quantity);
  });

  cart=[];
  saveStore();
  renderCart();
  renderProducts();

  document.getElementById("checkoutModal").classList.remove("open");
  event.currentTarget.reset();

  alert("บันทึกคำสั่งซื้อเรียบร้อย เลขที่ "+order.id+" (ระบบทดลอง ยังไม่มีการชำระเงินจริง)");
});

// ผูกเหตุการณ์ค้นหาและเรียงสินค้า
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("sortSelect").addEventListener("change",renderProducts);

// เริ่มต้นแสดงผลเมื่อเปิดหน้าเว็บ
renderCategories();
renderProducts();
renderCart();