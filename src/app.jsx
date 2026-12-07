
const {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback
}=React;


/* =========================================================
   SUPABASE
========================================================= */

const SUPABASE_URL=
"https://irudfkepeocdcmocyvpi.supabase.co";

const SUPABASE_ANON_KEY=
"sb_publishable_RS0kurqUR1cEE-lHBAdZDA_SRgH-m5X";

const supabase=
window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth:{
      persistSession:false,
      autoRefreshToken:false,
      detectSessionInUrl:false
    },
    global:{
      headers:{
        "Cache-Control":"no-cache"
      }
    }
  }
);

const SITE_ID=1;
const STORAGE_BUCKET="catalog-images";


/* =========================================================
   STORES
========================================================= */

const PRIVACY_DEFAULT=
`Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında bu katalog sitesinin ziyaretçilerini bilgilendirmek amacıyla hazırlanmıştır.

Veri sorumlusu
OFISCHI, İnegöl / Bursa.

Hangi veriler işlenir?
Bu sitede üyelik veya form bulunmaz; ziyaretçilerden ad, telefon veya e-posta gibi bilgiler toplanmaz. Bizimle telefon, WhatsApp veya e-posta üzerinden iletişime geçtiğinizde paylaştığınız bilgiler yalnızca talebinize yanıt vermek ve teklif hazırlamak amacıyla kullanılır.

Çerezler ve tarayıcı kaydı
Site reklam, takip veya analiz çerezi kullanmaz.

Hizmet sağlayıcılar
Katalog içeriği ve ürün görselleri Supabase (İrlanda) sunucularında saklanır. Site harici yazı tipi, analiz veya takip betiği yüklemez. Sitenin barındırıldığı sunucu, teknik zorunluluk olarak bağlantı kayıtları (IP adresi, tarih ve saat) tutabilir.

Aktarım
Kişisel verileriniz satılmaz ve pazarlama amacıyla üçüncü kişilerle paylaşılmaz; yalnızca yasal zorunluluk hâlinde yetkili kurumlara aktarılabilir.

Haklarınız
KVKK'nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz. Taleplerinizi sitedeki iletişim kanallarından bize iletebilirsiniz.`;


const STORES=[
  {
    id:"premium",
    name:"Premium",
    subtitle:"Premium Koleksiyon"
  },
  {
    id:"outlet",
    name:"Outlet",
    subtitle:"Outlet Koleksiyon"
  }
];


/* =========================================================
   CATEGORIES
========================================================= */

const CATS=[
  "VIP Makam Takımları",
  "Makam Takımları",
  "Personel Takımları",
  "Toplantı Masaları",
  "Workstation",
  "Loby Koltukları",
  "Ofis Koltukları",
  "Fileli Koltuklar",
  "Aksesuarlar"
];


/* =========================================================
   THEMES
========================================================= */

const THEMES=[
  {
    id:"graphite",
    name:"Grafit",
    bg:"#141416",
    card:"#1D1E21",
    accent:"#C9A227",
    text:"#EDEDEF"
  },
  {
    id:"walnut",
    name:"Ceviz",
    bg:"#F5F1EA",
    card:"#FFFFFF",
    accent:"#8B4A2B",
    text:"#2A2016"
  },
  {
    id:"navy",
    name:"Lacivert",
    bg:"#F4F6FA",
    card:"#FFFFFF",
    accent:"#1E3A5F",
    text:"#101826"
  },
  {
    id:"goldnight",
    name:"Antrasit Altın",
    bg:"#1B1B1F",
    card:"#242428",
    accent:"#D4AF37",
    text:"#F0EFEA"
  },
  {
    id:"concrete",
    name:"Beton Gri",
    bg:"#EEEEEC",
    card:"#FFFFFF",
    accent:"#4A4A4A",
    text:"#1C1C1C"
  }
];


/* =========================================================
   CURRENCIES
========================================================= */

const CURRENCIES=[
  {
    id:"TRY",
    symbol:"₺",
    name:"TL"
  },
  {
    id:"USD",
    symbol:"$",
    name:"USD"
  },
  {
    id:"EUR",
    symbol:"€",
    name:"EUR"
  }
];


/* =========================================================
   ID
========================================================= */

function uid(){

  return(
    Math.random().toString(36).slice(2,10)+
    Date.now().toString(36)
  );

}


/* =========================================================
   CATEGORY
========================================================= */

function createCategory(name){

  return{
    id:uid(),
    name:name,
    items:[]
  };

}


function createDefaultCategories(){

  return CATS.map(createCategory);

}


/* =========================================================
   STORE
========================================================= */

function createEmptyStore(logo=null){

  return{

    logo:{
      src:logo?.src||null,
      size:Number(logo?.size)||110,

      position:
        logo?.position==="right"
        ?"right"
        :logo?.position==="center"
        ?"center"
        :"left"
    },

    categories:
      createDefaultCategories()

  };

}


/* =========================================================
   DEFAULT
========================================================= */

function defaultData(){

  return{

    siteName:"Ofischi",
    subtitle:"Ofis Mobilyaları",
    eyebrow:"İNEGÖL ÜRETİM",
    phone:"+90 500 000 00 00",
    privacyText:"",

    logo:{
      src:"./ofischi_logo_transparent.png",
      size:110,
      position:"left"
    },

    theme:{
      ...THEMES[0],
      bgImage:null
    },

    cardImgSize:180,

    currency:{
      selected:"TRY",
      usdRate:40,
      eurRate:47
    },

    stores:{

      premium:
        createEmptyStore({
          src:"./ofischi_logo_transparent.png",
          size:110,
          position:"left"
        }),

      outlet:
        createEmptyStore()

    }

  };

}


/* =========================================================
   PRICE NORMALIZE
========================================================= */

function normalizePrice(price){

  if(!price){

    return{
      contactOnly:true,
      amount:null,
      parts:[]
    };

  }

  let parts=[];

  if(Array.isArray(price.parts)){

    parts=
      price.parts.map(p=>({

        id:p.id||uid(),

        name:
          typeof p.name==="string"
          ?p.name
          :"Ürün",

        amount:
          p.amount===null||
          p.amount===undefined||
          p.amount===""
          ?null
          :Number(p.amount),

        contactOnly:
          !!p.contactOnly

      }));

  }

  if(
    parts.length===0 &&
    price.amount!==null &&
    price.amount!==undefined &&
    price.amount!==""
  ){

    parts.push({

      id:uid(),

      name:"Ürün",

      amount:Number(price.amount),

      contactOnly:
        !!price.contactOnly

    });

  }

  return{

    contactOnly:
      !!price.contactOnly&&
      parts.length===0,

    amount:
      price.amount??null,

    parts

  };

}


/* =========================================================
   ITEM NORMALIZE
========================================================= */

function normalizeItem(item){

  item=item||{};

  return{

    ...item,

    id:item.id||uid(),

    name:
      typeof item.name==="string"
      ?item.name
      :"Yeni Ürün",

    desc:
      typeof item.desc==="string"
      ?item.desc
      :"",

    dims:
      typeof item.dims==="string"
      ?item.dims
      :"",

    image:
      item.image||null,

    price:
      normalizePrice(item.price)

  };

}


/* =========================================================
   CATEGORIES NORMALIZE
========================================================= */

function normalizeCategories(categories){

  if(!Array.isArray(categories)){
    return createDefaultCategories();
  }

  return categories.map(category=>({

    id:
      category.id||uid(),

    name:
      typeof category.name==="string"
      ?category.name
      :(category.name?.tr||"Yeni Kategori"),

    items:
      Array.isArray(category.items)
      ?category.items.map(normalizeItem)
      :[]

  }));

}


/* =========================================================
   LOGO NORMALIZE
========================================================= */

function normalizeLogo(
  logo,
  fallback=null
){

  const source=
    logo||
    fallback||
    {};

  return{

    src:
      source.src||null,

    size:
      Number(source.size)||110,

    position:
      source.position==="right"
      ?"right"
      :source.position==="center"
      ?"center"
      :"left"

  };

}


/* =========================================================
   STORE NORMALIZE
========================================================= */

function normalizeStore(
  store,
  legacyLogo=null
){

  return{

    logo:
      normalizeLogo(
        store?.logo,
        legacyLogo
      ),

    categories:
      normalizeCategories(
        store?.categories
      )

  };

}


/* =========================================================
   DATA NORMALIZE
========================================================= */

function normalizeData(input){

  const base=
    defaultData();

  if(
    !input||
    typeof input!=="object"
  ){
    return base;
  }

  const result={
    ...base,
    ...input
  };

  result.logo={
    ...base.logo,
    ...(input.logo||{})
  };

  result.theme={
    ...base.theme,
    ...(input.theme||{})
  };

  result.currency={
    ...base.currency,
    ...(input.currency||{})
  };

  if(
    input.stores &&
    typeof input.stores==="object"
  ){

    const legacyLogo=
      input.logo||
      base.logo;

    result.stores={

      premium:
        normalizeStore(
          input.stores.premium,
          legacyLogo
        ),

      outlet:
        normalizeStore(
          input.stores.outlet,
          legacyLogo
        )

    };

  }
  else if(
    Array.isArray(input.categories)
  ){

    const legacyLogo=
      input.logo||
      base.logo;

    result.stores={

      premium:{

        logo:
          normalizeLogo(
            legacyLogo
          ),

        categories:
          normalizeCategories(
            input.categories
          )

      },

      outlet:
        createEmptyStore()

    };

  }
  else{

    const legacyLogo=
      input.logo||
      base.logo;

    result.stores={

      premium:
        createEmptyStore(
          legacyLogo
        ),

      outlet:
        createEmptyStore()

    };

  }

  result.siteName=
    typeof input.siteName==="string"
    ?input.siteName
    :"Ofischi";

  result.subtitle=
    typeof input.subtitle==="string"
    ?input.subtitle
    :"Ofis Mobilyaları";

  result.eyebrow=
    typeof input.eyebrow==="string"
    ?input.eyebrow
    :"İNEGÖL ÜRETİM";

  result.phone=
    typeof input.phone==="string"
    ?input.phone
    :"";

  result.privacyText=
    typeof input.privacyText==="string"
    ?input.privacyText.slice(0,8000)
    :"";

  result.cardImgSize=
    Number(input.cardImgSize)||
    180;

  result.stores.premium.logo=
    normalizeLogo(
      result.stores.premium.logo,
      result.logo
    );

  result.stores.outlet.logo=
    normalizeLogo(
      result.stores.outlet.logo,
      result.logo
    );

  return result;

}


/* =========================================================
   IMAGE HELPERS
========================================================= */

function dataUrlToBlob(dataUrl){

  const parts=
    dataUrl.split(",");

  const meta=
    parts[0]||"";

  const data=
    parts[1]||"";

  const mimeMatch=
    meta.match(/data:([^;]+)/);

  const mime=
    mimeMatch
    ?mimeMatch[1]
    :"image/jpeg";

  const binary=
    atob(data);

  const bytes=
    new Uint8Array(
      binary.length
    );

  for(
    let i=0;
    i<binary.length;
    i++
  ){

    bytes[i]=
      binary.charCodeAt(i);

  }

  return new Blob(
    [bytes],
    {
      type:mime
    }
  );

}


function resizeImg(
  file,
  maxWidth=700,
  quality=.70
){

  return new Promise(
    (resolve,reject)=>{

      const reader=
        new FileReader();

      reader.onload=
        event=>{

          const img=
            new Image();

          img.onload=()=>{

            let width=
              img.width;

            let height=
              img.height;

            if(width>maxWidth){

              const ratio=
                maxWidth/width;

              width=
                maxWidth;

              height=
                Math.round(
                  height*ratio
                );

            }

            const canvas=
              document.createElement(
                "canvas"
              );

            canvas.width=
              width;

            canvas.height=
              height;

            const ctx=
              canvas.getContext("2d");

            if(!ctx){

              reject(
                new Error(
                  "Canvas desteklenmiyor"
                )
              );

              return;

            }

            ctx.drawImage(
              img,
              0,
              0,
              width,
              height
            );

            resolve(
              canvas.toDataURL(
                "image/webp",
                quality
              )
            );

          };

          img.onerror=()=>{

            reject(
              new Error(
                "Görsel okunamadı"
              )
            );

          };

          img.src=
            event.target.result;

        };

      reader.onerror=()=>{

        reject(
          new Error(
            "Dosya okunamadı"
          )
        );

      };

      reader.readAsDataURL(file);

    }
  );

}


/* =========================================================
   STORAGE
========================================================= */

function storagePath(
  type,
  id
){

  return(
    SITE_ID+
    "/"+
    type+
    "/"+
    id+
    "-"+
    Date.now()+
    ".webp"
  );

}


async function uploadBlobToStorage(
  blob,
  path
){

  const result=
    await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(
      path,
      blob,
      {
        contentType:
          "image/webp",

        cacheControl:
          "31536000",

        upsert:false
      }
    );

  if(result.error){
    throw result.error;
  }

  return(
    supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path)
    ?.data
    ?.publicUrl||
    null
  );

}


/* =========================================================
   ICON
========================================================= */

function Icon({
  type,
  size=18
}){

  const props={

    width:size,
    height:size,

    viewBox:"0 0 24 24",

    fill:"none",

    stroke:"currentColor",

    strokeWidth:2,

    strokeLinecap:"round",

    strokeLinejoin:"round"

  };

  let content=null;


  if(type==="settings"){

    content=(<>

      <circle
        cx="12"
        cy="12"
        r="3"
      />

      <path d="
        M19.4 15
        a1.7 1.7 0 0 0 .3 1.9
        l.1.1-1.7 1.7-.1-.1
        a1.7 1.7 0 0 0-1.9-.3
        1.7 1.7 0 0 0-1.1 1.6
        v.1h-2.4v-.1
        a1.7 1.7 0 0 0-1.1-1.6
        1.7 1.7 0 0 0-1.9.3
        l-.1.1-1.7-1.7.1-.1
        a1.7 1.7 0 0 0 .3-1.9
        1.7 1.7 0 0 0-1.6-1.1
        H6v-2.4h.1
        a1.7 1.7 0 0 0 1.6-1.1
        1.7 1.7 0 0 0-.3-1.9
        l-.1-.1L9 6.7l.1.1
        a1.7 1.7 0 0 0 1.9.3
        A1.7 1.7 0 0 0 12 5.5
        v-.1h2.4v.1
        a1.7 1.7 0 0 0 1 1.6
        1.7 1.7 0 0 0 1.9-.3
        l.1-.1 1.7 1.7-.1.1
        a1.7 1.7 0 0 0-.3 1.9
        1.7 1.7 0 0 0-.3 1.9
        1.7 1.7 0 0 0 1.6 1.1
        1.7 1.7 0 0 0 1.6 1
        h.1V14h-.1
        a1.7 1.7 0 0 0-1.6 1z
      "/>

    </>);

  }

  else if(
    type==="x"||
    type==="close"
  ){

    content=(<>

      <path d="M6 6l12 12"/>
      <path d="M18 6L6 18"/>

    </>);

  }

  else if(type==="plus"){

    content=(<>

      <path d="M12 5v14"/>
      <path d="M5 12h14"/>

    </>);

  }

  else if(type==="trash"){

    content=(<>

      <path d="M3 6h18"/>
      <path d="M8 6V4h8v2"/>
      <path d="M19 6l-1 14H6L5 6"/>
      <path d="M10 11v5"/>
      <path d="M14 11v5"/>

    </>);

  }

  else if(type==="upload"){

    content=(<>

      <path d="M12 16V4"/>
      <path d="M7 9l5-5 5 5"/>
      <path d="M5 20h14"/>

    </>);

  }

  else if(type==="up"){

    content=
      <path d="m18 15-6-6-6 6"/>;

  }

  else if(type==="down"){

    content=
      <path d="m6 9 6 6 6-6"/>;

  }

  else if(type==="save"){

    content=(<>

      <path d="
        M19 21H5a2 2 0 0 1-2-2V5
        a2 2 0 0 1 2-2h11l5 5v11
        a2 2 0 0 1-2 2Z
      "/>

      <path d="M17 21v-8H7v8"/>
      <path d="M7 3v5h8"/>

    </>);

  }

  else if(type==="image"){

    content=(<>

      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="2"
      />

      <circle
        cx="8.5"
        cy="8.5"
        r="1.5"
      />

      <path d="m21 15-5-5L5 21"/>

    </>);

  }

  else if(type==="lock"){

    content=(<>

      <rect
        x="4"
        y="10"
        width="16"
        height="10"
        rx="2"
      />

      <path
        d="M8 10V7a4 4 0 0 1 8 0v3"
      />

    </>);

  }

  else if(type==="check"){

    content=
      <path d="m5 12 4 4L19 6"/>;

  }

  else if(type==="phone"){

    content=(
      <path d="
        M22 16.92v3
        a2 2 0 0 1-2.18 2
        A19.8 19.8 0 0 1 3.07 5.18
        A2 2 0 0 1 5.05 3h3
        a2 2 0 0 1 2 1.72
        c.12.9.33 1.78.62 2.63
        a2 2 0 0 1-.45 2.11L9 10.73
        a16 16 0 0 0 4.27 4.27
        l1.27-1.27
        a2 2 0 0 1 2.11-.45
        c.85.29 1.73.5 2.63.62
        A2 2 0 0 1 22 16.92z
      "/>
    );

  }

  else if(type==="search"){

    content=(<>

      <circle
        cx="11"
        cy="11"
        r="7"
      />

      <path d="m20 20-4-4"/>

    </>);

  }

  else if(type==="arrow"){

    content=(<>

      <path d="M5 12h14"/>
      <path d="m13 6 6 6-6 6"/>

    </>);

  }

  else if(type==="copy"){
    content=(<>
      <rect x="9" y="9" width="12" height="12" rx="2"/>
      <path d="M5 15V5a2 2 0 0 1 2-2h10"/>
    </>);
  }
  else if(type==="left"){
    content=
      <path d="m15 6-6 6 6 6"/>;
  }
  else if(type==="right"){
    content=
      <path d="m9 6 6 6-6 6"/>;
  }
  else if(type==="grid"){
    content=(<>
      <rect x="3" y="3" width="7" height="7" rx="1.5"/>
      <rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/>
      <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </>);
  }
  else if(type==="palette"){
    content=(<>
      <circle cx="12" cy="12" r="9"/>
      <circle cx="8" cy="10" r="1.2"/>
      <circle cx="12" cy="7.5" r="1.2"/>
      <circle cx="16" cy="10" r="1.2"/>
      <path d="M12 21a2.5 2.5 0 0 1 0-5h2a3 3 0 0 0 3-3"/>
    </>);
  }
  else if(type==="expand"){

    content=(<>

      <path d="M8 3H5a2 2 0 0 0-2 2v3"/>
      <path d="M16 3h3a2 2 0 0 1 2 2v3"/>
      <path d="M21 16v3a2 2 0 0 1-2 2h-3"/>
      <path d="M3 16v3a2 2 0 0 0 2 2h3"/>

    </>);

  }

  return(
    <svg {...props}>
      {content}
    </svg>
  );

}


/* =========================================================
   APP
========================================================= */

function App(){

  const [data,setData]=
    useState(null);

  const [loading,setLoading]=
    useState(true);

  const [saving,setSaving]=
    useState(false);

  const [saved,setSaved]=
    useState(false);

  const [toast,setToast]=
    useState("");

  const [store,setStore]=
    useState("premium");

  const [activeCat,setActiveCat]=
    useState(null);

  const [openCategories,setOpenCategories]=
    useState({});

  const [currencyMenuOpen,setCurrencyMenuOpen]=
    useState(false);

  const [search,setSearch]=
    useState("");

  const [selectedProduct,setSelectedProduct]=
    useState(null);

  const [imageViewer,setImageViewer]=
    useState(null);

  const [panelOpen,setPanelOpen]=
    useState(false);

  const [unlocked,setUnlocked]=
    useState(false);

  const [pinModal,setPinModal]=
    useState(false);

  const [loginEmail,setLoginEmail]=
    useState("");

  const [pinInput,setPinInput]=
    useState("");

  const [pinError,setPinError]=
    useState("");

  const [loginBusy,setLoginBusy]=
    useState(false);

  const [adminEmail,setAdminEmail]=
    useState("");

  const [privacyOpen,setPrivacyOpen]=
    useState(false);

  const [tab,setTab]=
    useState("urunler");

  const [editItemId,setEditItemId]=
    useState(null);

  const [adminCatId,setAdminCatId]=
    useState(null);

  const [adminSearch,setAdminSearch]=
    useState("");

  const editImageRef=
    useRef(null);

  const adminAsideRef=
    useRef(null);

  const adminListScrollRef=
    useRef(0);

  const [busy,setBusy]=
    useState(false);


  const dirtyRef=
    useRef(false);

  const dataRef=
    useRef(null);

  const logoRef=
    useRef(null);

  /* =======================================================
     LOGO LONG PRESS
  ======================================================= */

  const logoLongPressTimerRef=
    useRef(null);

  const bgRef=
    useRef(null);

  const itemRefs=
    useRef({});

  const productGridRef=
    useRef(null);

  const realtimeChannelRef=
    useRef(null);

  const toastTimerRef=
    useRef(null);

  const lastSavedJsonRef=
    useRef("");

  const selectedProductIdRef=
    useRef(null);

  const savedSnapshotRef=
    useRef(null);


  /* =======================================================
     DATA REF
  ======================================================= */

  useEffect(()=>{

    dataRef.current=
      data;

  },[data]);


  /* =======================================================
     SELECTED PRODUCT REF
  ======================================================= */

  useEffect(()=>{

    selectedProductIdRef.current=
      selectedProduct?.id||null;

  },[selectedProduct]);


  /* =======================================================
     TOAST
  ======================================================= */

  const showToast=
    useCallback(
      message=>{

        setToast(message);

        if(toastTimerRef.current){

          clearTimeout(
            toastTimerRef.current
          );

        }

        toastTimerRef.current=
          setTimeout(
            ()=>setToast(""),
            2600
          );

      },
      []
    );


  /* =======================================================
     CLEANUP
  ======================================================= */

  useEffect(()=>{

    return()=>{

      if(toastTimerRef.current){

        clearTimeout(
          toastTimerRef.current
        );

      }

      if(logoLongPressTimerRef.current){

        clearTimeout(
          logoLongPressTimerRef.current
        );

      }

      if(
        realtimeChannelRef.current
      ){

        supabase.removeChannel(
          realtimeChannelRef.current
        );

      }

    };

  },[]);


  /* =======================================================
     CATEGORY
  ======================================================= */

  function toggleCategory(id){

    setOpenCategories(
      previous=>({

        ...previous,

        [id]:
          !previous[id]

      })
    );

  }


  function openCategory(id){

    setOpenCategories(
      previous=>({

        ...previous,

        [id]:true

      })
    );

  }


  /* =======================================================
     LOAD
  ======================================================= */

  useEffect(()=>{

    let cancelled=false;

    async function load(){

      const started=
        performance.now();

      try{

        const result=
          await supabase
          .from("site_data")
          .select("data")
          .eq("id",SITE_ID)
          .maybeSingle();

        if(result.error){
          throw result.error;
        }

        let loaded;

        if(
          result.data &&
          result.data.data
        ){

          loaded=
            normalizeData(
              result.data.data
            );

        }
        else{

          loaded=
            defaultData();

          const insertResult=
            await supabase
            .from("site_data")
            .upsert(
              {
                id:SITE_ID,
                data:loaded,
                updated_at:
                  new Date().toISOString()
              },
              {
                onConflict:"id"
              }
            );

          if(insertResult.error){
            throw insertResult.error;
          }

        }

        if(cancelled){
          return;
        }

        const json=
          JSON.stringify(loaded);

        lastSavedJsonRef.current=
          json;

        savedSnapshotRef.current=
          json;

        dirtyRef.current=false;

        dataRef.current=
          loaded;

        setData(loaded);

        const first=
          loaded
          .stores
          ?.premium
          ?.categories
          ?.[0]
          ?.id||
          null;

        setActiveCat(first);


        /* =================================================
           REALTIME
        ================================================= */

        const channel=
          supabase
          .channel(
            "ofischi-site-"+SITE_ID
          )
          .on(
            "postgres_changes",
            {
              event:"UPDATE",
              schema:"public",
              table:"site_data",
              filter:
                "id=eq."+SITE_ID
            },
            payload=>{

              const incoming=
                payload?.new?.data;

              if(!incoming){
                return;
              }

              const incomingData=
                normalizeData(
                  incoming
                );

              const incomingJson=
                JSON.stringify(
                  incomingData
                );

              if(
                incomingJson===
                lastSavedJsonRef.current
              ){
                return;
              }

              if(
                dirtyRef.current
              ){
                return;
              }

              lastSavedJsonRef.current=
                incomingJson;

              savedSnapshotRef.current=
                incomingJson;

              dataRef.current=
                incomingData;

              setData(
                incomingData
              );

              setActiveCat(
                current=>{

                  const cats=
                    incomingData
                    .stores?.[store]
                    ?.categories||[];

                  if(
                    cats.some(
                      category=>
                        category.id===current
                    )
                  ){

                    return current;

                  }

                  return(
                    cats[0]?.id||
                    null
                  );

                }
              );

              const selectedId=
                selectedProductIdRef.current;

              if(selectedId){

                let found=null;

                Object.values(
                  incomingData.stores||{}
                ).forEach(
                  storeData=>{

                    (
                      storeData.categories||[]
                    ).forEach(
                      category=>{

                        const product=
                          (
                            category.items||[]
                          ).find(
                            item=>
                              item.id===
                              selectedId
                          );

                        if(product){
                          found=product;
                        }

                      }
                    );

                  }
                );

                setSelectedProduct(
                  found||null
                );

              }

            }
          )
          .subscribe(
            status=>{

              console.log(
                "Ofischi Realtime:",
                status
              );

            }
          );

        realtimeChannelRef.current=
          channel;

        console.log(
          "Ofischi yükleme:",
          Math.round(
            performance.now()-started
          )+"ms"
        );

      }
      catch(error){

        console.error(
          "VERİ OKUMA HATASI:",
          error
        );

        const fallback=
          defaultData();

        dataRef.current=
          fallback;

        savedSnapshotRef.current=
          JSON.stringify(
            fallback
          );

        lastSavedJsonRef.current=
          JSON.stringify(
            fallback
          );

        dirtyRef.current=false;

        setData(fallback);

        setActiveCat(
          fallback
          .stores
          .premium
          .categories
          ?.[0]
          ?.id||
          null
        );

        showToast(
          "Veritabanı bağlantısı kontrol edilmeli"
        );

      }
      finally{

        if(!cancelled){

          setLoading(false);

        }

      }

    }

    load();

    return()=>{

      cancelled=true;

      if(
        realtimeChannelRef.current
      ){

        supabase.removeChannel(
          realtimeChannelRef.current
        );

        realtimeChannelRef.current=
          null;

      }

    };

  },[]);


  /* =======================================================
     STORE
  ======================================================= */

  function changeStore(nextStore){

    setStore(nextStore);

    setSearch("");

    setCurrencyMenuOpen(false);

    const cats=
      dataRef.current
      ?.stores
      ?.[nextStore]
      ?.categories||[];

    setActiveCat(
      cats[0]?.id||null
    );

    setOpenCategories({});

    setSelectedProduct(null);

    setEditItemId(null);

    setAdminCatId(null);

    setAdminSearch("");

  }


  /* =======================================================
     UPDATE DATA
  ======================================================= */

  const updateData=
    useCallback(
      callback=>{

        setData(previous=>{

          if(!previous){
            return previous;
          }

          const copy={
            ...previous
          };

          callback(copy);

          dataRef.current=
            copy;

          dirtyRef.current=
            true;

          setSaved(false);

          return copy;

        });

      },
      []
    );


  /* =======================================================
     PATH
  ======================================================= */

  function setPath(
    path,
    value
  ){

    updateData(copy=>{

      let target=copy;

      for(
        let i=0;
        i<path.length-1;
        i++
      ){

        const key=
          path[i];

        target[key]={
          ...(target[key]||{})
        };

        target=
          target[key];

      }

      target[
        path[path.length-1]
      ]=value;

    });

  }


  /* =======================================================
     CURRENCY
  ======================================================= */

  function getCurrency(){

    return(
      CURRENCIES.find(
        item=>
          item.id===
          (
            data?.currency?.selected||
            "TRY"
          )
      )||
      CURRENCIES[0]
    );

  }


  /* =======================================================
     CONVERT
  ======================================================= */

  function convertPrice(amount){

    if(
      amount===null||
      amount===undefined||
      amount===""
    ){
      return null;
    }

    const currency=
      data?.currency?.selected||
      "TRY";

    const numeric=
      Number(amount);

    if(!Number.isFinite(numeric)){
      return null;
    }

    if(currency==="USD"){

      const rate=
        Number(
          data?.currency?.usdRate
        );

      if(!rate||rate<=0){
        return null;
      }

      return numeric/rate;

    }

    if(currency==="EUR"){

      const rate=
        Number(
          data?.currency?.eurRate
        );

      if(!rate||rate<=0){
        return null;
      }

      return numeric/rate;

    }

    return numeric;

  }


  /* =======================================================
     FORMAT
  ======================================================= */

  function formatAmount(amount){

    const converted=
      convertPrice(amount);

    if(converted===null){
      return null;
    }

    const currency=
      getCurrency();

    const decimals=
      currency.id==="TRY"
      ?0
      :2;

    const formatted=
      converted.toLocaleString(
        "tr-TR",
        {
          minimumFractionDigits:
            decimals,

          maximumFractionDigits:
            decimals
        }
      );

    if(currency.id==="USD"){
      return "$"+formatted;
    }

    if(currency.id==="EUR"){
      return "€"+formatted;
    }

    return formatted+" ₺";

  }


  /* =======================================================
     PRODUCT TOTAL
  ======================================================= */

  function getProductTotal(item){

    const price=
      normalizePrice(
        item?.price
      );

    if(!price.parts.length){

      if(
        price.amount!==null&&
        price.amount!==undefined&&
        price.amount!==""
      ){

        const number=
          Number(price.amount);

        return Number.isFinite(number)
          ?number
          :null;

      }

      return null;

    }

    let total=0;

    let hasAmount=false;

    for(
      const part of price.parts
    ){

      if(
        part.contactOnly||
        part.amount===null||
        part.amount===undefined||
        part.amount===""
      ){
        continue;
      }

      const amount=
        Number(part.amount);

      if(Number.isFinite(amount)){

        total+=amount;
        hasAmount=true;

      }

    }

    return hasAmount
      ?total
      :null;

  }


  function productTotalText(item){

    const total=
      getProductTotal(item);

    if(total===null){
      return null;
    }

    return formatAmount(total);

  }


  /* =======================================================
     SAVE
  ======================================================= */

  const save=
    useCallback(
      async(options={})=>{

        const closeAfter=
          options?.close!==false;

        const current=
          dataRef.current;

        if(
          !current||
          saving||
          busy
        ){
          return false;
        }

        if(!dirtyRef.current){

          if(closeAfter){
            setPanelOpen(false);
          }

          return true;

        }

        const clean=
          normalizeData(current);

        const cleanJson=
          JSON.stringify(clean);

        setSaving(true);

        try{

          const result=
            await supabase
            .from("site_data")
            .upsert(
              {
                id:SITE_ID,
                data:clean,
                updated_at:
                  new Date().toISOString()
              },
              {
                onConflict:"id"
              }
            );

          if(result.error){
            throw result.error;
          }

          lastSavedJsonRef.current=
            cleanJson;

          savedSnapshotRef.current=
            cleanJson;

          dataRef.current=
            clean;

          dirtyRef.current=false;

          setData(clean);

          setSaved(true);

          showToast(
            "Başarıyla kaydedildi"
          );

          setTimeout(()=>{

            setSaved(false);

            if(closeAfter){
              setPanelOpen(false);
            }

          },closeAfter?550:1800);

          return true;

        }
        catch(error){

          console.error(
            "KAYDETME HATASI:",
            error
          );

          const denied=
            error?.code==="42501"||
            error?.status===401||
            error?.status===403;

          if(denied){

            setUnlocked(false);

          }

          showToast(
            denied
            ?"Oturum süresi doldu. Tekrar giriş yapıp kaydedin."
            :"Kaydetme hatası"
          );

          return false;

        }
        finally{

          setSaving(false);

        }

      },
      [
        saving,
        busy,
        showToast
      ]
    );


  /* =======================================================
     ADMIN OPEN
  ======================================================= */

  function openAdmin(){

    if(unlocked){

      if(!dirtyRef.current){

        savedSnapshotRef.current=
          JSON.stringify(
            dataRef.current
          );

      }

      setPanelOpen(true);

      return;

    }

    setPinInput("");

    setPinError("");

    setPinModal(true);

  }


  /* =======================================================
     LOGO LONG PRESS ADMIN
  ======================================================= */

  function startLogoLongPress(){

    if(logoLongPressTimerRef.current){

      clearTimeout(
        logoLongPressTimerRef.current
      );

    }

    logoLongPressTimerRef.current=
      setTimeout(()=>{

        logoLongPressTimerRef.current=
          null;

        openAdmin();

      },3000);

  }


  function cancelLogoLongPress(){

    if(logoLongPressTimerRef.current){

      clearTimeout(
        logoLongPressTimerRef.current
      );

      logoLongPressTimerRef.current=
        null;

    }

  }


  /* =======================================================
     CLOSE WITHOUT SAVE
  ======================================================= */

  function closeAdminWithoutSave(){

    if(dirtyRef.current){

      const snapshot=
        savedSnapshotRef.current;

      if(snapshot){

        const restored=
          normalizeData(
            JSON.parse(snapshot)
          );

        dataRef.current=
          restored;

        setData(restored);

      }

      dirtyRef.current=false;

      setSaved(false);

    }

    setPanelOpen(false);

  }


  /* =======================================================
     PIN
  ======================================================= */

  async function tryUnlock(){

    if(loginBusy){
      return;
    }

    const email=
      loginEmail.trim().toLowerCase();

    if(
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
      !pinInput
    ){

      setPinError(
        "E-posta ve şifreyi girin."
      );

      return;

    }

    setLoginBusy(true);

    setPinError("");

    try{

      const login=
        await supabase.auth.signInWithPassword({
          email,
          password:pinInput
        });

      if(login.error){

        const status=
          login.error.status;

        setPinError(
          status===429
          ?"Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin."
          :status===400
          ?"E-posta veya şifre hatalı."
          :"Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin."
        );

        return;

      }

      const check=
        await supabase.rpc("am_i_super");

      if(check.error||check.data!==true){

        await supabase.auth.signOut();

        setPinError(
          "Bu hesabın yönetim yetkisi yok."
        );

        return;

      }

      setAdminEmail(email);

      setUnlocked(true);

      setPinModal(false);

      setPanelOpen(true);

      setPinInput("");

      savedSnapshotRef.current=
        JSON.stringify(
          dataRef.current
        );

    }
    catch(error){

      setPinError(
        "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin."
      );

    }
    finally{

      setLoginBusy(false);

    }

  }


  async function logout(){

    closeAdminWithoutSave();

    try{
      await supabase.auth.signOut();
    }
    catch(error){}

    setUnlocked(false);

    setAdminEmail("");

    showToast(
      "Çıkış yapıldı"
    );

  }




  /* =======================================================
     CATEGORY ADD
  ======================================================= */

  function addCategory(){

    const category=
      createCategory(
        "Yeni Kategori"
      );

    updateData(copy=>{

      copy.stores[store].categories=[
        ...copy.stores[store].categories,
        category
      ];

    });

    setActiveCat(
      category.id
    );

    openCategory(
      category.id
    );

    return category.id;

  }


  /* =======================================================
     CATEGORY DELETE
  ======================================================= */

  function deleteCategory(id){

    if(
      !confirm(
        "Bu kategori ve içindeki ürünler silinsin mi?"
      )
    ){
      return false;
    }

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.filter(
          category=>
            category.id!==id
        );

    });

    const remaining=
      dataRef.current
      .stores[store]
      .categories
      .filter(
        category=>
          category.id!==id
      );

    setActiveCat(
      remaining[0]?.id||null
    );


    return true;

  }


  /* =======================================================
     CATEGORY RENAME
  ======================================================= */

  function renameCategory(
    id,
    value
  ){

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>
            category.id===id
            ?{
              ...category,
              name:value
            }
            :category
        );

    });

  }


  /* =======================================================
     CATEGORY MOVE
  ======================================================= */

  function moveCategory(
    id,
    direction
  ){

    updateData(copy=>{

      const list=[
        ...copy.stores[store].categories
      ];

      const index=
        list.findIndex(
          x=>x.id===id
        );

      const target=
        index+direction;

      if(
        index<0||
        target<0||
        target>=list.length
      ){
        return;
      }

      [
        list[index],
        list[target]
      ]=[
        list[target],
        list[index]
      ];

      copy.stores[store].categories=
        list;

    });

  }


  /* =======================================================
     ITEM ADD
  ======================================================= */

  function addItem(categoryId){

    const item={

      id:uid(),

      name:"Yeni Ürün",

      desc:"",

      dims:"",

      image:null,

      price:{
        contactOnly:false,
        amount:null,
        parts:[]
      }

    };

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>
            category.id===categoryId
            ?{
              ...category,

              items:[
                ...category.items,
                item
              ]

            }
            :category
        );

    });

    openCategory(categoryId);

    return item.id;

  }


  /* =======================================================
     ITEM UPDATE
  ======================================================= */

  function updateItem(
    categoryId,
    itemId,
    field,
    value
  ){

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            return{

              ...category,

              items:
                category.items.map(
                  item=>
                    item.id===itemId
                    ?{
                      ...item,
                      [field]:value
                    }
                    :item
                )

            };

          }
        );

    });

  }


  /* =======================================================
     ITEM DELETE
  ======================================================= */

  function deleteItem(
    categoryId,
    itemId
  ){

    if(
      !confirm(
        "Bu ürün silinsin mi?"
      )
    ){
      return false;
    }

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>
            category.id===categoryId
            ?{
              ...category,

              items:
                category.items.filter(
                  item=>
                    item.id!==itemId
                )

            }
            :category
        );

    });


    return true;

  }


  /* =======================================================
     ITEM MOVE
  ======================================================= */

  function moveItem(
    categoryId,
    itemId,
    direction
  ){

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            const list=[
              ...category.items
            ];

            const index=
              list.findIndex(
                x=>x.id===itemId
              );

            const target=
              index+direction;

            if(
              index<0||
              target<0||
              target>=list.length
            ){
              return category;
            }

            [
              list[index],
              list[target]
            ]=[
              list[target],
              list[index]
            ];

            return{

              ...category,

              items:list

            };

          }
        );

    });

  }


  /* =======================================================
     ITEM DUPLICATE
  ======================================================= */

  function duplicateItem(
    categoryId,
    itemId
  ){

    const newId=
      uid();

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            const index=
              category.items.findIndex(
                x=>x.id===itemId
              );

            if(index<0){
              return category;
            }

            const source=
              category.items[index];

            const price=
              normalizePrice(
                source.price
              );

            const clone={
              ...source,
              id:newId,
              name:
                (source.name||"Ürün")+
                " (kopya)",
              price:{
                ...price,
                parts:
                  price.parts.map(
                    part=>({
                      ...part,
                      id:uid()
                    })
                  )
              }
            };

            const items=[
              ...category.items
            ];

            items.splice(
              index+1,
              0,
              clone
            );

            return{
              ...category,
              items
            };

          }
        );

    });

    return newId;

  }


  /* =======================================================
     ITEM CHANGE CATEGORY
  ======================================================= */

  function moveItemToCategory(
    fromId,
    itemId,
    toId
  ){

    if(fromId===toId){
      return;
    }

    updateData(copy=>{

      const list=
        copy.stores[store].categories;

      const item=
        list
        .find(
          category=>
            category.id===fromId
        )
        ?.items
        .find(
          x=>x.id===itemId
        );

      if(!item){
        return;
      }

      copy.stores[store].categories=
        list.map(
          category=>
            category.id===fromId
            ?{
              ...category,
              items:
                category.items.filter(
                  x=>x.id!==itemId
                )
            }
            :category.id===toId
            ?{
              ...category,
              items:[
                ...category.items,
                item
              ]
            }
            :category
        );

    });

  }


  /* =======================================================
     ADMIN CLOSE (ASK IF DIRTY)
  ======================================================= */

  function requestCloseAdmin(){

    if(
      dirtyRef.current&&
      !confirm(
        "Kaydedilmemiş değişiklikler var. Kaydetmeden çıkılsın mı?"
      )
    ){
      return;
    }

    setEditItemId(null);

    closeAdminWithoutSave();

  }


  function openEdit(id){

    if(adminAsideRef.current){
      adminListScrollRef.current=
        adminAsideRef.current.scrollTop;
    }

    setEditItemId(id);

    requestAnimationFrame(()=>{
      if(adminAsideRef.current){
        adminAsideRef.current.scrollTop=0;
      }
    });

  }


  function closeEdit(){

    setEditItemId(null);

    requestAnimationFrame(()=>{
      if(adminAsideRef.current){
        adminAsideRef.current.scrollTop=
          adminListScrollRef.current;
      }
    });

  }


  async function saveAndBack(){

    const ok=
      await save({
        close:false
      });

    if(ok){
      closeEdit();
    }

  }


  function formatTL(amount){

    if(
      amount===null||
      amount===undefined||
      !Number.isFinite(Number(amount))
    ){
      return null;
    }

    return(
      Number(amount).toLocaleString(
        "tr-TR",
        {
          maximumFractionDigits:2
        }
      )+
      " ₺"
    );

  }


  /* =======================================================
     PRICE PART ADD
  ======================================================= */

  function addPricePart(
    categoryId,
    itemId
  ){

    const part={

      id:uid(),

      name:"Yeni Parça",

      amount:null,

      contactOnly:false

    };

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            return{

              ...category,

              items:
                category.items.map(
                  item=>{

                    if(
                      item.id!==itemId
                    ){
                      return item;
                    }

                    const oldPrice=
                      normalizePrice(
                        item.price
                      );

                    return{

                      ...item,

                      price:{

                        ...oldPrice,

                        contactOnly:false,

                        parts:[
                          ...oldPrice.parts,
                          part
                        ]

                      }

                    };

                  }
                )

            };

          }
        );

    });

  }


  /* =======================================================
     PRICE PART UPDATE
  ======================================================= */

  function updatePricePart(
    categoryId,
    itemId,
    partId,
    field,
    value
  ){

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            return{

              ...category,

              items:
                category.items.map(
                  item=>{

                    if(
                      item.id!==itemId
                    ){
                      return item;
                    }

                    const price=
                      normalizePrice(
                        item.price
                      );

                    return{

                      ...item,

                      price:{

                        ...price,

                        parts:
                          price.parts.map(
                            part=>
                              part.id===partId
                              ?{
                                ...part,
                                [field]:value
                              }
                              :part
                          )

                      }

                    };

                  }
                )

            };

          }
        );

    });

  }


  /* =======================================================
     PRICE DELETE
  ======================================================= */

  function deletePricePart(
    categoryId,
    itemId,
    partId
  ){

    updateData(copy=>{

      copy.stores[store].categories=
        copy.stores[store].categories.map(
          category=>{

            if(
              category.id!==categoryId
            ){
              return category;
            }

            return{

              ...category,

              items:
                category.items.map(
                  item=>{

                    if(
                      item.id!==itemId
                    ){
                      return item;
                    }

                    const price=
                      normalizePrice(
                        item.price
                      );

                    return{

                      ...item,

                      price:{

                        ...price,

                        parts:
                          price.parts.filter(
                            part=>
                              part.id!==partId
                          )

                      }

                    };

                  }
                )

            };

          }
        );

    });

  }


  /* =======================================================
     ITEM IMAGE
  ======================================================= */

  async function uploadItemImage(
    categoryId,
    itemId,
    event
  ){

    const file=
      event.target.files?.[0];

    if(!file){
      return;
    }

    setBusy(true);

    try{

      const compressed=
        await resizeImg(
          file,
          700,
          .70
        );

      const blob=
        dataUrlToBlob(
          compressed
        );

      const path=
        storagePath(
          "products",
          itemId
        );

      const url=
        await uploadBlobToStorage(
          blob,
          path
        );

      updateItem(
        categoryId,
        itemId,
        "image",
        url
      );

      showToast(
        "Görsel hazırlandı"
      );

    }
    catch(error){

      console.error(
        "GÖRSEL HATASI:",
        error
      );

      showToast(
        "Görsel yüklenemedi"
      );

    }
    finally{

      setBusy(false);

      if(event.target){
        event.target.value="";
      }

    }

  }


  /* =======================================================
     LOGO
  ======================================================= */

  async function uploadLogo(event){

    const file=
      event.target.files?.[0];

    if(!file){
      return;
    }

    setBusy(true);

    try{

      const compressed=
        await resizeImg(
          file,
          700,
          .88
        );

      const blob=
        dataUrlToBlob(
          compressed
        );

      const path=
        storagePath(
          "logo",
          store+"-logo"
        );

      const url=
        await uploadBlobToStorage(
          blob,
          path
        );

      setPath(
        [
          "stores",
          store,
          "logo",
          "src"
        ],
        url
      );

      showToast(
        "Logo hazırlandı"
      );

    }
    catch(error){

      console.error(
        "LOGO HATASI:",
        error
      );

      showToast(
        "Logo yüklenemedi"
      );

    }
    finally{

      setBusy(false);

      if(event.target){
        event.target.value="";
      }

    }

  }


  /* =======================================================
     BACKGROUND
  ======================================================= */

  async function uploadBackground(event){

    const file=
      event.target.files?.[0];

    if(!file){
      return;
    }

    setBusy(true);

    try{

      const compressed=
        await resizeImg(
          file,
          1200,
          .65
        );

      const blob=
        dataUrlToBlob(
          compressed
        );

      const url=
        await uploadBlobToStorage(
          blob,
          storagePath(
            "background",
            "background"
          )
        );

      setPath(
        ["theme","bgImage"],
        url
      );

      showToast(
        "Arka plan hazırlandı"
      );

    }
    catch(error){

      console.error(
        "ARKA PLAN HATASI:",
        error
      );

      showToast(
        "Arka plan yüklenemedi"
      );

    }
    finally{

      setBusy(false);

      if(event.target){
        event.target.value="";
      }

    }

  }


  /* =======================================================
     THEME
  ======================================================= */

  function applyTheme(theme){

    updateData(copy=>{

      copy.theme={

        ...copy.theme,

        bg:theme.bg,

        card:theme.card,

        accent:theme.accent,

        text:theme.text

      };

    });

  }


  /* =======================================================
     RESET
  ======================================================= */

  function resetDefault(){

    if(
      !confirm(
        "Tüm ayarlar varsılana döndürülsün mü?"
      )
    ){
      return;
    }

    const fresh=
      defaultData();

    dataRef.current=
      fresh;

    setData(fresh);

    dirtyRef.current=
      true;

    setStore("premium");

    setActiveCat(
      fresh
      .stores
      .premium
      .categories
      ?.[0]
      ?.id||
      null
    );

    setOpenCategories({});

    showToast(
      "Varsayılan ayarlar yüklendi"
    );

  }


  /* =======================================================
     LOADING
  ======================================================= */

  if(loading){

    return(

      <div
        style={{

          minHeight:"100vh",

          background:"#141416",

          color:"#aaa",

          display:"flex",

          alignItems:"center",

          justifyContent:"center",

          fontFamily:
            "Inter,system-ui,sans-serif"

        }}
      >

        <div
          style={{
            animation:
              "fadeIn .4s ease"
          }}
          className="text-sm"
        >
          Ofischi yükleniyor...
        </div>

      </div>

    );

  }


  /* =======================================================
     DATA YOK
  ======================================================= */

  if(!data){

    return(

      <div
        style={{

          minHeight:"100vh",

          background:"#141416",

          color:"#f87171",

          display:"flex",

          alignItems:"center",

          justifyContent:"center"

        }}
      >
        Site verileri yüklenemedi.
      </div>

    );

  }


  /* =======================================================
     CURRENT
  ======================================================= */

  const currentStore=
    data.stores?.[store];

  const categories=
    currentStore?.categories||[];

  const activeCategory=
    categories.find(
      category=>
        category.id===activeCat
    )||
    categories[0]||
    null;


  /* =======================================================
     PRODUCTS
  ======================================================= */

  const allProducts=
    categories.flatMap(
      category=>
        (category.items||[])
        .map(
          item=>({

            ...item,

            categoryName:
              category.name

          })
        )
    );


  /* =======================================================
     SEARCH
  ======================================================= */

  const normalizedSearch=
    search
    .trim()
    .toLocaleLowerCase(
      "tr-TR"
    );

  let visibleProducts;

  if(normalizedSearch){

    visibleProducts=
      allProducts.filter(
        item=>{

          const text=(

            (item.name||"")+
            " "+
            (item.desc||"")+
            " "+
            (item.dims||"")+
            " "+
            (item.categoryName||"")

          )
          .toLocaleLowerCase(
            "tr-TR"
          );

          return text.includes(
            normalizedSearch
          );

        }
      );

  }
  else{

    visibleProducts=
      activeCategory?.items||[];

  }


  const theme=
    data.theme;

  const currency=
    getCurrency();

  const currentLogo=
    data.stores?.[store]?.logo||
    normalizeLogo(data.logo);


  /* =======================================================
     PRICE TEXT
  ======================================================= */

  function priceText(part){

    if(
      !part||
      part.contactOnly||
      part.amount===null||
      part.amount===undefined||
      part.amount===""
    ){

      return "Fiyat için iletişime geçin";

    }

    return(
      formatAmount(part.amount)||
      "Fiyat için iletişime geçin"
    );

  }


  /* =======================================================
     ROOT STYLE
  ======================================================= */

  const rootStyle={

    minHeight:"100vh",

    backgroundColor:
      theme.bg,

    backgroundImage:
      theme.bgImage
      ?`
        linear-gradient(
          ${theme.bg}e8,
          ${theme.bg}f3
        ),
        url(${theme.bgImage})
      `
      :undefined,

    backgroundSize:"cover",

    backgroundPosition:"center",

    color:
      theme.text,

    fontFamily:
      "Inter,system-ui,sans-serif",

    "--accent":
      theme.accent

  };


  /* =======================================================
     RENDER
  ======================================================= */

  return(

    <div
      className="liquid-bg"
      style={rootStyle}
    >

      <div
        className="liquid-light-one"
        aria-hidden="true"
      />

      <div
        className="liquid-light-two"
        aria-hidden="true"
      />

      <div
        className="luxury-surface"
        aria-hidden="true"
      />


      {/* =================================================
          TOP MENU
      ================================================= */}

      <div
        className="fixed top-3 left-3 right-3 z-40"
        style={{
          animation:
            "luxuryEnter .6s cubic-bezier(.2,.75,.2,1) both"
        }}
      >

        <div
          className="max-w-5xl mx-auto flex justify-between items-center gap-2"
        >

          <div
            className="flex gap-1 p-1 rounded-full glass"
          >

            {STORES.map(item=>(

              <button
                key={item.id}
                onClick={()=>
                  changeStore(item.id)
                }
                className="liquid-button px-4 py-2 rounded-full text-xs font-bold"
                style={{

                  background:
                    store===item.id
                    ?theme.accent
                    :"transparent",

                  color:
                    store===item.id
                    ?" #fff"
                    :theme.text,

                  opacity:
                    store===item.id
                    ?1
                    :.58,

                  boxShadow:
                    store===item.id
                    ?`0 5px 18px ${theme.accent}38`
                    :"none"

                }}
              >

                {item.name}

              </button>

            ))}

          </div>


          <div
            className="flex items-center gap-2"
          >

            {/* CURRENCY */}

            <div className="relative">

              <button
                onClick={()=>
                  setCurrencyMenuOpen(
                    previous=>!previous
                  )
                }
                className="liquid-button h-10 min-w-[58px] px-3 rounded-full flex items-center justify-center gap-1.5 font-bold text-sm"
                style={{

                  background:
                    theme.accent,

                  color:"#fff",

                  boxShadow:
                    `0 7px 22px ${theme.accent}38`

                }}
              >

                {currency.symbol}

                <Icon
                  type={
                    currencyMenuOpen
                    ?"up"
                    :"down"
                  }
                  size={13}
                />

              </button>


              {currencyMenuOpen&&(

                <div
                  className="absolute right-0 mt-2 w-36 rounded-2xl overflow-hidden glass-strong"
                  style={{

                    zIndex:1000,

                    animation:
                      "pop .22s cubic-bezier(.22,1,.36,1) both"

                  }}
                >

                  <div
                    className="px-3 py-2 text-[9px] uppercase tracking-widest font-bold opacity-40 border-b"
                    style={{
                      borderColor:
                        theme.text+"12"
                    }}
                  >
                    Para Birimi
                  </div>


                  {CURRENCIES.map(c=>(

                    <button
                      key={c.id}
                      onClick={()=>{

                        setPath(
                          [
                            "currency",
                            "selected"
                          ],
                          c.id
                        );

                        setCurrencyMenuOpen(
                          false
                        );

                      }}
                      className="w-full px-3 py-3 flex items-center justify-between text-sm font-semibold transition"
                      style={{

                        background:
                          currency.id===c.id
                          ?theme.accent+"18"
                          :"transparent",

                        color:
                          theme.text

                      }}
                    >

                      <span
                        className="flex items-center gap-2"
                      >

                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                          style={{

                            background:
                              currency.id===c.id
                              ?theme.accent
                              :theme.accent+"18",

                            color:
                              currency.id===c.id
                              ?" #fff"
                              :theme.accent

                          }}
                        >

                          {c.symbol}

                        </span>

                        <span>
                          {c.name}
                        </span>

                      </span>


                      {currency.id===c.id&&(

                        <Icon
                          type="check"
                          size={15}
                        />

                      )}

                    </button>

                  ))}

                </div>

              )}

            </div>


            {/* SEARCH */}

            <button
              onClick={()=>
                setSearch(
                  search
                  ?""
                  :" "
                )
              }
              className="liquid-button glass w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                color:theme.text
              }}
            >

              <Icon
                type="search"
                size={18}
              />

            </button>

          </div>

        </div>

      </div>


      {/* =================================================
          SEARCH
      ================================================= */}

      {search!==""&&(

        <div
          className="fixed top-[64px] left-3 right-3 z-40"
          style={{
            animation:
              "fadeIn .22s ease"
          }}
        >

          <div
            className="max-w-5xl mx-auto relative"
          >

            <input
              autoFocus
              value={search.trim()}
              onChange={e=>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Ürün ara..."
              className="search-input"
              style={{
                color:theme.text
              }}
            />

          </div>

        </div>

      )}


      {/* =================================================
          HEADER
      ================================================= */}

      <header
        className="px-6 pb-7 max-w-5xl mx-auto"
        style={{
          paddingTop:"106px"
        }}
      >

        <div
          onPointerDown={startLogoLongPress}
          onPointerUp={cancelLogoLongPress}
          onPointerCancel={cancelLogoLongPress}
          onPointerLeave={cancelLogoLongPress}
          onContextMenu={e=>e.preventDefault()}
          style={{

            width:"100%",

            display:"flex",

            justifyContent:
              currentLogo.position==="left"
              ?"flex-start"
              :currentLogo.position==="right"
              ?"flex-end"
              :"center",

            marginBottom:16,

            cursor:"pointer",

            userSelect:"none",

            WebkitUserSelect:"none",

            WebkitTouchCallout:"none"

          }}
        >

          {currentLogo.src?(

            <img
              src={currentLogo.src}
              alt="Ofischi"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              draggable="false"
              style={{

                width:
                  currentLogo.size,

                maxWidth:"70vw",

                maxHeight:
                  currentLogo.size,

                objectFit:"contain",

                display:"block",

                animation:
                  "pop .45s cubic-bezier(.22,1,.36,1) .12s both"

              }}
            />

          ):(

            <div
              style={{

                fontSize:50,

                fontWeight:800,

                color:
                  theme.accent,

                animation:
                  "pop .45s cubic-bezier(.22,1,.36,1) .12s both"

              }}
            >
              O
            </div>

          )}

        </div>


        <div className="text-center">

          <div
            className="text-[10px] font-bold tracking-[.28em] mb-2"
            style={{
              color:theme.accent,
              animation:
                "fadeIn .4s ease .18s both"
            }}
          >
            {data.eyebrow}
          </div>


          <h1
            className="text-3xl font-bold leading-tight"
            style={{
              animation:
                "fadeIn .5s ease .22s both"
            }}
          >
            {data.siteName}
          </h1>


          <p
            className="text-sm opacity-60 mt-2"
            style={{
              animation:
                "fadeIn .5s ease .28s both"
            }}
          >

            {store==="premium"
              ?"Premium Ofis Mobilyaları"
              :"Outlet Ofis Mobilyaları"}

          </p>


          {data.phone&&(

            <a
              href={
                "tel:"+
                data.phone.replace(
                  /\s/g,
                  ""
                )
              }
              className="liquid-button mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
              style={{

                background:
                  theme.accent,

                color:"#fff",

                boxShadow:
                  `0 8px 22px ${theme.accent}30`,

                animation:
                  "pop .4s cubic-bezier(.22,1,.36,1) .34s both"

              }}
            >

              <Icon
                type="phone"
                size={15}
              />

              {data.phone}

            </a>

          )}

        </div>

      </header>


      {/* =================================================
          STORE TITLE
      ================================================= */}

      <div
        className="max-w-5xl mx-auto px-4 mb-1"
        style={{
          animation:
            "fadeIn .45s ease .25s both"
        }}
      >

        <div
          className="flex items-center justify-between"
        >

          <div>

            <div className="text-xl font-bold">
              {store==="premium"
                ?"Premium"
                :"Outlet"}
            </div>


            <div
              className="text-[11px] opacity-45 mt-1"
            >

              {currentStore?.categories?.reduce(
                (total,c)=>
                  total+(c.items?.length||0),
                0
              )}

              {" "}
              ürün

            </div>

          </div>


          {search.trim()&&(

            <button
              onClick={()=>
                setSearch("")
              }
              className="text-xs opacity-60 hover:opacity-100 transition"
            >
              Aramayı temizle
            </button>

          )}

        </div>

      </div>


      {/* =================================================
          CATEGORIES
      ================================================= */}

      {!search.trim()&&(

        <div
          className="px-4 pt-3 pb-2 category-bar"
        >

          <div
            className="max-w-5xl mx-auto category-scroll"
          >

            {categories.map(
              (category,index)=>(

                <button
                  key={category.id}

                  onClick={()=>{

                    setActiveCat(
                      category.id
                    );

                    setOpenCategories({});

                    requestAnimationFrame(()=>{

                      setTimeout(()=>{

                        productGridRef.current?.scrollIntoView({

                          behavior:"smooth",

                          block:"start"

                        });

                      },30);

                    });

                  }}

                  className={
                    "category-chip "+
                    (
                      category.id===activeCat
                      ?"active"
                      :""
                    )
                  }

                  style={{

                    background:
                      category.id===activeCat
                      ?`linear-gradient(135deg,${theme.accent},${theme.accent}dd)`
                      :`rgba(255,255,255,.045)`,

                    color:
                      category.id===activeCat
                      ?" #fff"
                      :theme.text,

                    borderColor:
                      category.id===activeCat
                      ?theme.accent+"70"
                      :theme.text+"12",

                    opacity:
                      category.id===activeCat
                      ?1
                      :.78,

                    "--accent":
                      theme.accent,

                    animation:
                      `categoryEnter .3s cubic-bezier(.22,1,.36,1) ${Math.min(index,8)*25}ms both`

                  }}
                >

                  {category.name}

                </button>

              )
            )}

          </div>

        </div>

      )}


      {/* =================================================
          PRODUCT GRID
      ================================================= */}

      <main
        ref={productGridRef}

        key={
          search.trim()
          ?`search-${search}`
          :activeCat
        }

        className="product-grid px-4 pt-4 pb-28 max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 gap-3"
      >


        {search.trim()&&(

          <div
            className="col-span-full mb-1"
            style={{
              animation:
                "fadeIn .25s ease"
            }}
          >

            <div className="text-xs opacity-50">

              "{search.trim()}" için{" "}
              {visibleProducts.length} ürün bulundu

            </div>

          </div>

        )}


        {visibleProducts.length===0&&(

          <div
            className="col-span-full text-center py-16 opacity-50"
            style={{
              animation:
                "fadeIn .3s ease"
            }}
          >

            {search.trim()
              ?"Aradığınız ürün bulunamadı."
              :"Henüz ürün eklenmedi."}

          </div>

        )}


        {visibleProducts.map(
          (item,index)=>{

            const totalText=
              productTotalText(item);

            return(

              <article
                key={item.id}

                onClick={()=>
                  setSelectedProduct(item)
                }

                className="product-card glass rounded-2xl cursor-pointer"

                style={{

                  background:
                    theme.card,

                  boxShadow:
                    "0 6px 22px rgba(0,0,0,.15)",

                  border:
                    "1px solid rgba(255,255,255,.06)",

                  animationDelay:
                    `${Math.min(index,10)*30}ms`

                }}
              >


                {/* IMAGE */}

                <div
                  className="product-image"
                  style={{

                    height:
                      data.cardImgSize,

                    backgroundColor:
                      theme.accent+"12",

                    display:
                      item.image
                      ?"block"
                      :"flex",

                    alignItems:"center",

                    justifyContent:
                      "center"

                  }}
                >

                  {item.image?(

                    <img
                      src={item.image}
                      alt={item.name}

                      loading={
                        index<4
                        ?"eager"
                        :"lazy"
                      }

                      decoding="async"
                    />

                  ):(

                    <Icon
                      type="image"
                      size={28}
                    />

                  )}

                </div>


                {/* CONTENT */}

                <div className="p-3">

                  <div
                    className="font-semibold text-sm leading-tight"
                  >
                    {item.name}
                  </div>


                  {item.desc&&(

                    <div
                      className="text-[11px] opacity-55 mt-1 leading-snug"
                      style={{

                        display:
                          "-webkit-box",

                        WebkitLineClamp:2,

                        WebkitBoxOrient:
                          "vertical",

                        overflow:
                          "hidden"

                      }}
                    >
                      {item.desc}
                    </div>

                  )}


                  {item.dims&&(

                    <div
                      className="text-[10px] opacity-45 mt-1"
                    >
                      {item.dims}
                    </div>

                  )}


                  {totalText&&(

                    <div
                      className="text-[12px] font-bold mt-2"
                      style={{
                        color:
                          theme.accent
                      }}
                    >
                      Toplam: {totalText}
                    </div>

                  )}


                  <div
                    className="mt-2 text-[10px] opacity-45 flex items-center gap-1"
                  >

                    Detaylı fiyatlar

                    <Icon
                      type="arrow"
                      size={11}
                    />

                  </div>

                </div>

              </article>

            );

          }
        )}

      </main>


      <footer
        className="relative z-10 flex justify-center px-4 pt-2 pb-10"
      >

        <button
          type="button"

          onClick={()=>
            setPrivacyOpen(true)
          }

          className="text-[11px] tracking-wide opacity-55 hover:opacity-90 underline underline-offset-4 py-3 px-2"
        >
          KVKK ve Gizlilik
        </button>

      </footer>


      {privacyOpen&&(

        <div
          className="fixed inset-0 z-[520] modal-backdrop flex items-center justify-center p-4"

          onClick={()=>
            setPrivacyOpen(false)
          }

          role="dialog"

          aria-modal="true"

          aria-label="KVKK ve Gizlilik"
        >

          <div
            className="product-modal w-full max-w-lg max-h-[85vh] overflow-y-auto glass-strong rounded-3xl p-6"

            style={{
              color:"#fff"
            }}

            onClick={e=>
              e.stopPropagation()
            }
          >

            <div className="flex items-start gap-3 mb-4">

              <h2 className="flex-1 font-bold text-lg">
                KVKK ve Gizlilik
              </h2>

              <button
                type="button"

                onClick={()=>
                  setPrivacyOpen(false)
                }

                className="liquid-button w-10 h-10 rounded-full flex items-center justify-center glass-dark"

                aria-label="Kapat"
              >

                <Icon
                  type="x"
                  size={18}
                />

              </button>

            </div>

            {String(
              (data.privacyText||"").trim()||
              PRIVACY_DEFAULT
            )
            .split(/\n\s*\n/)
            .map((block,i)=>{

              const lines=
                block.split("\n");

              return(

                <div
                  key={i}
                  className="mb-4 text-sm leading-relaxed text-neutral-200"
                >

                  {lines.length>1&&lines[0].length<60
                    ?<>
                      <div className="font-semibold text-white mb-1">
                        {lines[0]}
                      </div>
                      <div className="whitespace-pre-line">
                        {lines.slice(1).join("\n")}
                      </div>
                    </>
                    :<div className="whitespace-pre-line">
                      {block}
                    </div>
                  }

                </div>

              );

            })}

          </div>

        </div>

      )}


      {/* =================================================
          PRODUCT DETAIL
      ================================================= */}

      {selectedProduct&&(

        <div
          className="fixed inset-0 z-[100] modal-backdrop flex items-end sm:items-center justify-center p-0 sm:p-5"

          onClick={()=>
            setSelectedProduct(null)
          }
        >

          <div
            className="product-modal w-full sm:max-w-lg max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl glass-strong"

            style={{

              background:
                theme.card,

              color:
                theme.text

            }}

            onClick={e=>
              e.stopPropagation()
            }
          >

            {/* IMAGE */}

            <div className="relative">

              <div
                className="product-detail-image"

                onClick={()=>
                  selectedProduct.image&&
                  setImageViewer(
                    selectedProduct.image
                  )
                }

                style={{

                  height:300,

                  backgroundColor:
                    theme.accent+"12",

                  backgroundImage:
                    selectedProduct.image
                    ?`url(${selectedProduct.image})`
                    :undefined,

                  backgroundSize:"cover",

                  backgroundPosition:
                    "center",

                  display:
                    selectedProduct.image
                    ?"block"
                    :"flex",

                  alignItems:"center",

                  justifyContent:
                    "center"

                }}
              >

                {!selectedProduct.image&&(

                  <Icon
                    type="image"
                    size={42}
                  />

                )}


                {selectedProduct.image&&(

                  <div
                    className="absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center glass-dark"
                    style={{
                      color:"#fff"
                    }}
                  >

                    <Icon
                      type="expand"
                      size={17}
                    />

                  </div>

                )}

              </div>


              <button
                onClick={()=>
                  setSelectedProduct(null)
                }

                className="liquid-button absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center glass-dark"

                style={{
                  color:"#fff"
                }}
              >

                <Icon
                  type="x"
                  size={20}
                />

              </button>

            </div>


            {/* DETAILS */}

            <div className="p-5">

              <div
                className="text-[10px] uppercase tracking-widest font-bold mb-2"
                style={{
                  color:
                    theme.accent
                }}
              >

                {store==="premium"
                  ?"PREMIUM"
                  :"OUTLET"}

              </div>


              <h2 className="text-2xl font-bold">
                {selectedProduct.name}
              </h2>


              {selectedProduct.desc&&(

                <p
                  className="text-sm opacity-65 mt-2 leading-relaxed"
                >
                  {selectedProduct.desc}
                </p>

              )}


              {selectedProduct.dims&&(

                <div
                  className="mt-3 px-3 py-2 rounded-xl"
                  style={{

                    background:
                      theme.accent+"12",

                    border:
                      "1px solid "+
                      theme.accent+"18"

                  }}
                >

                  <span className="text-xs">
                    Ölçüler:
                  </span>{" "}

                  <strong>
                    {selectedProduct.dims}
                  </strong>

                </div>

              )}


              {/* PRICES */}

              <div className="mt-5">

                <div
                  className="text-[10px] uppercase tracking-widest font-bold opacity-50 mb-3"
                >
                  Fiyatlar
                </div>


                {normalizePrice(
                  selectedProduct.price
                ).parts.length>0?(

                  <div className="space-y-2">

                    {normalizePrice(
                      selectedProduct.price
                    ).parts.map(
                      part=>(

                        <div
                          key={part.id}

                          className="price-row rounded-xl p-3 flex items-center justify-between gap-3"

                          style={{

                            border:
                              "1px solid "+
                              theme.text+"0e",

                            background:
                              "rgba(0,0,0,.10)"

                          }}
                        >

                          <div className="text-sm font-medium">
                            {part.name}
                          </div>


                          <div
                            className="text-sm font-bold whitespace-nowrap"
                            style={{
                              color:
                                theme.accent
                            }}
                          >
                            {priceText(part)}
                          </div>

                        </div>

                      )
                    )}

                  </div>

                ):(

                  <div
                    className="rounded-xl p-4 text-center"
                    style={{

                      background:
                        theme.accent+"12",

                      color:
                        theme.accent

                    }}
                  >
                    Fiyat için iletişime geçin
                  </div>

                )}

              </div>


              {/* TOTAL */}

              {productTotalText(
                selectedProduct
              )&&(

                <div
                  className="mt-5 p-4 rounded-2xl text-center"

                  style={{

                    background:
                      theme.accent+"15",

                    border:
                      "1px solid "+
                      theme.accent+"30",

                    boxShadow:
                      `inset 0 1px 0 ${theme.accent}12`

                  }}
                >

                  <div
                    className="text-[10px] uppercase tracking-widest font-bold opacity-55"
                  >
                    Toplam Fiyat
                  </div>


                  <div
                    className="text-2xl font-extrabold mt-1"
                    style={{
                      color:
                        theme.accent
                    }}
                  >

                    {productTotalText(
                      selectedProduct
                    )}

                  </div>

                </div>

              )}


              {data.phone&&(

                <a
                  href={
                    "tel:"+
                    data.phone.replace(
                      /\s/g,
                      ""
                    )
                  }

                  className="liquid-button mt-5 w-full py-3.5 rounded-xl flex items-center justify-center gap-2 font-bold text-sm"

                  style={{

                    background:
                      theme.accent,

                    color:"#fff",

                    boxShadow:
                      `0 10px 28px ${theme.accent}35`

                  }}
                >

                  <Icon
                    type="phone"
                    size={16}
                  />

                  Fiyat / Bilgi İçin Ara

                </a>

              )}

            </div>

          </div>

        </div>

      )}


      {/* =================================================
          FULL IMAGE VIEWER
      ================================================= */}

      {imageViewer&&(

        <div
          className="fixed inset-0 z-[500] full-image-viewer flex items-center justify-center p-3"

          onClick={()=>
            setImageViewer(null)
          }
        >

          <img
            src={imageViewer}
            alt="Ürün görseli"
            decoding="async"

            onClick={e=>
              e.stopPropagation()
            }
          />


          <button
            onClick={()=>
              setImageViewer(null)
            }

            className="liquid-button absolute top-5 right-5 w-11 h-11 rounded-full flex items-center justify-center glass-dark"

            style={{
              color:"#fff"
            }}
          >

            <Icon
              type="x"
              size={21}
            />

          </button>

        </div>

      )}


      {/* =================================================
          TOAST
      ================================================= */}

      {toast&&(

        <div
          className="toast fixed bottom-24 right-[18px] z-[600] px-4 py-2.5 rounded-xl glass-dark text-white text-sm flex items-center gap-2"
        >

          <Icon
            type="check"
            size={15}
          />

          {toast}

        </div>

      )}


      {/* =================================================
          PIN
      ================================================= */}

      {pinModal&&(

        <div
          className="fixed inset-0 z-[200] modal-backdrop flex items-center justify-center p-4"
        >

          <div
            className="product-modal w-full max-w-xs glass-strong rounded-3xl p-6"
            style={{
              color:"#fff"
            }}
          >

            <div
              className="flex items-center gap-2 mb-4"
            >

              <Icon
                type="lock"
                size={18}
              />

              <h2 className="font-bold">
                Yönetim Girişi
              </h2>

            </div>


            <form
              onSubmit={e=>{
                e.preventDefault();
                tryUnlock();
              }}
            >

            <label className="block mb-3">

              <span className="block text-[11px] text-neutral-400 mb-1">
                E-posta
              </span>

              <input
                autoFocus

                type="email"

                autoComplete="username"

                inputMode="email"

                maxLength={120}

                value={loginEmail}

                onChange={e=>{
                  setLoginEmail(e.target.value);
                  setPinError("");
                }}

                className="admin-input"
              />

            </label>


            <label className="block">

              <span className="block text-[11px] text-neutral-400 mb-1">
                Şifre
              </span>

              <input
                type="password"

                autoComplete="current-password"

                maxLength={72}

                value={pinInput}

                onChange={e=>{
                  setPinInput(e.target.value);
                  setPinError("");
                }}

                className="admin-input"
              />

            </label>


            {pinError&&(

              <div
                className="text-xs text-red-400 mt-2"
                role="alert"
              >
                {pinError}
              </div>

            )}


            <div className="h-4"/>


            <div className="flex gap-2">

              <button
                type="button"

                onClick={()=>
                  setPinModal(false)
                }

                className="liquid-button flex-1 py-2.5 rounded-xl text-sm text-neutral-300 glass"
              >
                Vazgeç
              </button>


              <button
                type="submit"

                disabled={loginBusy}

                className="liquid-button flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"

                style={{
                  background:
                    theme.accent
                }}
              >
                {loginBusy?"Giriş yapılıyor…":"Giriş Yap"}
              </button>

            </div>

            </form>

          </div>

        </div>

      )}


      {/* =================================================
          ADMIN PANEL
      ================================================= */}

      {panelOpen&&unlocked&&(()=>{

        const adminCategory=
          categories.find(
            category=>
              category.id===adminCatId
          )||
          categories[0]||
          null;

        const adminCategoryIndex=
          adminCategory
          ?categories.findIndex(
            category=>
              category.id===adminCategory.id
          )
          :-1;

        const adminQuery=
          adminSearch
          .trim()
          .toLocaleLowerCase("tr-TR");

        const adminRows=
          adminQuery
          ?categories.flatMap(
            category=>
              (category.items||[])
              .filter(
                item=>
                  (
                    (item.name||"")+" "+
                    (item.desc||"")+" "+
                    (item.dims||"")
                  )
                  .toLocaleLowerCase("tr-TR")
                  .includes(adminQuery)
              )
              .map(
                item=>({
                  item,
                  category
                })
              )
          )
          :(adminCategory?.items||[])
          .map(
            item=>({
              item,
              category:adminCategory
            })
          );

        let editItem=null;
        let editCategory=null;

        if(editItemId){
          for(const category of categories){
            const found=
              (category.items||[])
              .find(
                item=>
                  item.id===editItemId
              );
            if(found){
              editItem=found;
              editCategory=category;
              break;
            }
          }
        }

        const editIndex=
          editItem
          ?editCategory.items.findIndex(
            item=>
              item.id===editItem.id
          )
          :-1;

        const editPrice=
          editItem
          ?normalizePrice(editItem.price)
          :null;

        const editTotal=
          editItem
          ?getProductTotal(editItem)
          :null;

        const isDirty=
          dirtyRef.current;

        const tabTitle=
          tab==="gorunum"
          ?"Görünüm"
          :tab==="ayarlar"
          ?"Ayarlar"
          :"Ürünler";

        const statusPill=(

          <span
            className="flex items-center gap-1.5 text-xs font-semibold px-3 h-8 rounded-full whitespace-nowrap"
            style={{
              color:
                saving
                ?"#D4D4D8"
                :isDirty
                ?"#FBBF24"
                :"#4ADE80",
              background:
                saving
                ?"rgba(255,255,255,.07)"
                :isDirty
                ?"rgba(251,191,36,.12)"
                :"rgba(74,222,128,.10)"
            }}
          >
            {!saving&&!isDirty&&(
              <Icon type="check" size={14}/>
            )}
            {saving
              ?"Kaydediliyor…"
              :isDirty
              ?"Kaydedilmedi"
              :"Kaydedildi"}
          </span>

        );

        const storeSwitch=(

          <div
            className="grid grid-cols-2 gap-1 rounded-xl p-1"
            style={{
              background:
                "rgba(255,255,255,.05)"
            }}
          >
            {STORES.map(s=>(
              <button
                key={s.id}
                onClick={()=>
                  changeStore(s.id)
                }
                className="liquid-button h-10 rounded-lg text-sm font-bold"
                style={{
                  background:
                    store===s.id
                    ?theme.accent
                    :"transparent",
                  color:
                    store===s.id
                    ?"#fff"
                    :"#A1A1AA"
                }}
              >
                {s.name}
              </button>
            ))}
          </div>

        );

        const glassBar={
          background:
            "rgba(14,14,16,.94)",
          backdropFilter:
            "blur(20px)",
          WebkitBackdropFilter:
            "blur(20px)"
        };

        return(

        <div
          className="admin-panel fixed inset-0 z-[180] flex justify-end"
        >

          <div
            className="flex-1 bg-black/45"
            onClick={
              requestCloseAdmin
            }
          />


          <aside
            ref={adminAsideRef}
            className="admin-aside w-full sm:w-[460px] h-full overflow-y-auto overflow-x-hidden shadow-2xl flex flex-col"

            style={{
              background:
                "#121214",
              color:"#fff",
              borderLeft:
                "1px solid rgba(255,255,255,.10)",
              backdropFilter:
                "blur(24px) saturate(130%)",
              WebkitBackdropFilter:
                "blur(24px) saturate(130%)"
            }}
          >

            {editItem?(

              <>

                {/* =========================================
                    PRODUCT EDIT · HEADER
                ========================================= */}

                <div
                  className="sticky top-0 z-20 px-3 py-3 flex items-center gap-2"
                  style={{
                    ...glassBar,
                    borderBottom:
                      "1px solid rgba(255,255,255,.08)"
                  }}
                >

                  <button
                    onClick={
                      closeEdit
                    }
                    aria-label="Listeye dön"
                    className="liquid-button w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background:
                        "rgba(255,255,255,.06)"
                    }}
                  >
                    <Icon type="left" size={20}/>
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[17px] truncate">
                      Ürünü Düzenle
                    </div>
                    <div className="text-xs text-neutral-400 truncate">
                      {editCategory.name}
                    </div>
                  </div>

                  <button
                    onClick={()=>{
                      const newId=
                        duplicateItem(
                          editCategory.id,
                          editItem.id
                        );
                      setEditItemId(newId);
                      showToast(
                        "Ürün kopyalandı"
                      );
                    }}
                    aria-label="Ürünü kopyala"
                    title="Kopyala"
                    className="liquid-button w-11 h-11 rounded-xl flex items-center justify-center text-neutral-300"
                    style={{
                      background:
                        "rgba(255,255,255,.06)"
                    }}
                  >
                    <Icon type="copy" size={18}/>
                  </button>

                  <button
                    onClick={()=>{
                      if(
                        deleteItem(
                          editCategory.id,
                          editItem.id
                        )
                      ){
                        closeEdit();
                      }
                    }}
                    aria-label="Ürünü sil"
                    title="Sil"
                    className="liquid-button w-11 h-11 rounded-xl flex items-center justify-center text-red-400"
                    style={{
                      background:
                        "rgba(248,113,113,.12)"
                    }}
                  >
                    <Icon type="trash" size={18}/>
                  </button>

                </div>


                {/* =========================================
                    PRODUCT EDIT · BODY
                ========================================= */}

                <div
                  className="flex-1 px-4 pt-4 pb-6 flex flex-col gap-4"
                  style={{
                    animation:
                      "fadeIn .22s ease"
                  }}
                >

                  <div>

                    <button
                      disabled={busy}
                      onClick={()=>
                        editImageRef.current?.click()
                      }
                      className="liquid-button relative w-full rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-2 text-sm text-neutral-400 disabled:opacity-60"
                      style={{
                        aspectRatio:"4 / 3",
                        maxHeight:300,
                        background:
                          "rgba(255,255,255,.04)",
                        border:
                          editItem.image
                          ?"1px solid rgba(255,255,255,.08)"
                          :"1.5px dashed rgba(255,255,255,.18)"
                      }}
                    >

                      {editItem.image?(

                        <>
                          <img
                            src={editItem.image}
                            alt={editItem.name||"Ürün"}
                            className="absolute inset-0 w-full h-full object-contain"
                            decoding="async"
                          />
                          <span
                            className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 h-10 rounded-full text-sm font-semibold text-white flex items-center gap-2 whitespace-nowrap"
                            style={{
                              background:
                                "rgba(0,0,0,.62)"
                            }}
                          >
                            <Icon type="upload" size={15}/>
                            {busy
                              ?"Yükleniyor…"
                              :"Fotoğrafı değiştir"}
                          </span>
                        </>

                      ):(

                        <>
                          <span style={{color:theme.accent}}>
                            <Icon type="image" size={32}/>
                          </span>
                          <span className="font-medium text-neutral-200">
                            {busy
                              ?"Yükleniyor…"
                              :"Fotoğraf çek veya seç"}
                          </span>
                          <span className="text-xs text-neutral-500">
                            Otomatik küçültülür
                          </span>
                        </>

                      )}

                    </button>

                    <input
                      ref={editImageRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e=>
                        uploadItemImage(
                          editCategory.id,
                          editItem.id,
                          e
                        )
                      }
                    />

                    {editItem.image&&(
                      <button
                        onClick={()=>
                          updateItem(
                            editCategory.id,
                            editItem.id,
                            "image",
                            null
                          )
                        }
                        className="liquid-button mt-2 h-10 px-3 rounded-xl text-xs text-neutral-400"
                        style={{
                          background:
                            "rgba(255,255,255,.04)"
                        }}
                      >
                        Fotoğrafı kaldır
                      </button>
                    )}

                  </div>


                  <label className="block">
                    <AdminLabel>
                      Ürün Adı
                    </AdminLabel>
                    <input
                      className="admin-input"
                      style={{
                        padding:"13px 14px",
                        fontSize:"15px"
                      }}
                      value={
                        editItem.name||""
                      }
                      maxLength={120}
                      onChange={e=>
                        updateItem(
                          editCategory.id,
                          editItem.id,
                          "name",
                          e.target.value
                        )
                      }
                      placeholder="Ürün adı"
                    />
                  </label>


                  <div className="grid grid-cols-2 gap-3">

                    <label className="block min-w-0">
                      <AdminLabel>
                        Kategori
                      </AdminLabel>
                      <select
                        className="admin-input"
                        style={{
                          padding:"13px 10px",
                          fontSize:"14px"
                        }}
                        value={
                          editCategory.id
                        }
                        onChange={e=>{
                          moveItemToCategory(
                            editCategory.id,
                            editItem.id,
                            e.target.value
                          );
                          setAdminCatId(
                            e.target.value
                          );
                        }}
                      >
                        {categories.map(category=>(
                          <option
                            key={category.id}
                            value={category.id}
                            style={{
                              background:"#1D1E21"
                            }}
                          >
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block min-w-0">
                      <AdminLabel>
                        Ölçü
                      </AdminLabel>
                      <input
                        className="admin-input"
                        style={{
                          padding:"13px 12px",
                          fontSize:"14px"
                        }}
                        value={
                          editItem.dims||""
                        }
                        maxLength={120}
                        onChange={e=>
                          updateItem(
                            editCategory.id,
                            editItem.id,
                            "dims",
                            e.target.value
                          )
                        }
                        placeholder="200x90x75 cm"
                      />
                    </label>

                  </div>


                  <label className="block">
                    <AdminLabel>
                      Özellikler
                    </AdminLabel>
                    <textarea
                      className="admin-input"
                      rows={3}
                      maxLength={1000}
                      style={{
                        fontSize:"14px",
                        resize:"vertical"
                      }}
                      value={
                        editItem.desc||""
                      }
                      onChange={e=>
                        updateItem(
                          editCategory.id,
                          editItem.id,
                          "desc",
                          e.target.value
                        )
                      }
                      placeholder="Malzeme, renk, garanti vb."
                    />
                  </label>


                  {/* PRICE */}

                  <div className="admin-section rounded-2xl p-4">

                    <div className="flex items-center justify-between gap-3 mb-3">

                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold">
                          Fiyat
                        </div>
                        <div className="text-xs text-neutral-400">
                          TL olarak girilir
                        </div>
                      </div>

                      <button
                        onClick={()=>
                          addPricePart(
                            editCategory.id,
                            editItem.id
                          )
                        }
                        className="liquid-button h-10 px-4 rounded-xl text-sm font-bold flex items-center gap-1.5 whitespace-nowrap"
                        style={{
                          color:theme.accent,
                          border:
                            "1px solid "+theme.accent
                        }}
                      >
                        <Icon type="plus" size={15}/>
                        Parça
                      </button>

                    </div>


                    {editPrice.parts.length===0&&(
                      <div className="text-xs text-neutral-400 py-3 text-center leading-relaxed">
                        Parça eklemezsen sitede "Fiyat için iletişime geçin" yazar.
                      </div>
                    )}


                    <div className="flex flex-col gap-3">

                      {editPrice.parts.map(part=>(

                        <div
                          key={part.id}
                          className="rounded-xl p-2.5"
                          style={{
                            background:
                              "rgba(0,0,0,.25)"
                          }}
                        >

                          <div className="flex gap-2">

                            <input
                              aria-label="Parça adı"
                              className="admin-input flex-1 min-w-0"
                              style={{
                                padding:"11px 10px",
                                fontSize:"14px"
                              }}
                              value={part.name}
                              maxLength={60}
                              onChange={e=>
                                updatePricePart(
                                  editCategory.id,
                                  editItem.id,
                                  part.id,
                                  "name",
                                  e.target.value
                                )
                              }
                              placeholder="Örn: Masa"
                            />

                            <input
                              aria-label="Parça fiyatı (TL)"
                              type="number"
                              inputMode="decimal"
                              min="0"
                              className="admin-input text-right"
                              style={{
                                width:"118px",
                                flexShrink:0,
                                padding:"11px 10px",
                                fontSize:"14px",
                                fontWeight:600,
                                opacity:
                                  part.contactOnly
                                  ?.4
                                  :1
                              }}
                              value={
                                part.amount??""
                              }
                              disabled={
                                part.contactOnly
                              }
                              onChange={e=>{
                                const value=
                                  e.target.value===""
                                  ?null
                                  :Math.max(
                                    0,
                                    Number(e.target.value)
                                  );
                                updatePricePart(
                                  editCategory.id,
                                  editItem.id,
                                  part.id,
                                  "amount",
                                  Number.isFinite(value)||value===null
                                  ?value
                                  :null
                                );
                              }}
                              placeholder="₺"
                            />

                            <button
                              onClick={()=>
                                deletePricePart(
                                  editCategory.id,
                                  editItem.id,
                                  part.id
                                )
                              }
                              aria-label="Parçayı sil"
                              className="liquid-button w-11 flex-shrink-0 rounded-xl flex items-center justify-center text-red-400"
                              style={{
                                background:
                                  "rgba(248,113,113,.10)"
                              }}
                            >
                              <Icon type="trash" size={15}/>
                            </button>

                          </div>

                          <label className="flex items-center gap-2.5 mt-2 min-h-[36px] text-sm text-neutral-300">
                            <input
                              type="checkbox"
                              className="w-5 h-5"
                              style={{
                                accentColor:
                                  theme.accent
                              }}
                              checked={
                                !!part.contactOnly
                              }
                              onChange={e=>
                                updatePricePart(
                                  editCategory.id,
                                  editItem.id,
                                  part.id,
                                  "contactOnly",
                                  e.target.checked
                                )
                              }
                            />
                            Bu parça için "Fiyat sor" göster
                          </label>

                        </div>

                      ))}

                    </div>


                    {editTotal!==null&&(

                      <div
                        className="mt-3 pt-3 flex items-center justify-between gap-3"
                        style={{
                          borderTop:
                            "1px solid rgba(255,255,255,.08)"
                        }}
                      >
                        <span className="text-sm text-neutral-400">
                          Toplam
                        </span>
                        <span className="text-right">
                          <strong
                            className="text-lg"
                            style={{
                              color:theme.accent
                            }}
                          >
                            {formatTL(editTotal)}
                          </strong>
                          {currency.id!=="TRY"&&formatAmount(editTotal)&&(
                            <span className="block text-xs text-neutral-500">
                              Sitede: {formatAmount(editTotal)}
                            </span>
                          )}
                        </span>
                      </div>

                    )}

                  </div>


                  {/* ORDER */}

                  <div className="admin-section rounded-2xl p-3 flex items-center gap-2">

                    <div className="flex-1 min-w-0 text-sm text-neutral-300">
                      Sıra: {editIndex+1} / {editCategory.items.length}
                    </div>

                    <button
                      onClick={()=>
                        moveItem(
                          editCategory.id,
                          editItem.id,
                          -1
                        )
                      }
                      disabled={editIndex<=0}
                      className="liquid-button h-11 px-3 rounded-xl text-sm flex items-center gap-1 disabled:opacity-25"
                      style={{
                        background:
                          "rgba(255,255,255,.06)"
                      }}
                    >
                      <Icon type="up" size={15}/>
                      Yukarı
                    </button>

                    <button
                      onClick={()=>
                        moveItem(
                          editCategory.id,
                          editItem.id,
                          1
                        )
                      }
                      disabled={
                        editIndex>=
                        editCategory.items.length-1
                      }
                      className="liquid-button h-11 px-3 rounded-xl text-sm flex items-center gap-1 disabled:opacity-25"
                      style={{
                        background:
                          "rgba(255,255,255,.06)"
                      }}
                    >
                      <Icon type="down" size={15}/>
                      Aşağı
                    </button>

                  </div>

                </div>


                {/* =========================================
                    PRODUCT EDIT · SAVE
                ========================================= */}

                <div
                  className="sticky bottom-0 z-20 px-4 pt-3"
                  style={{
                    ...glassBar,
                    borderTop:
                      "1px solid rgba(255,255,255,.08)",
                    paddingBottom:
                      "max(16px, env(safe-area-inset-bottom))"
                  }}
                >
                  <button
                    onClick={saveAndBack}
                    disabled={
                      saving||
                      busy
                    }
                    className="liquid-button w-full h-14 rounded-2xl text-base font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
                    style={{
                      background:
                        theme.accent,
                      boxShadow:
                        `0 8px 25px ${theme.accent}32`
                    }}
                  >
                    <Icon
                      type={
                        isDirty
                        ?"save"
                        :"check"
                      }
                      size={18}
                    />
                    {saving
                      ?"Kaydediliyor…"
                      :busy
                      ?"Fotoğraf yükleniyor…"
                      :isDirty
                      ?"Kaydet"
                      :"Bitti"}
                  </button>
                </div>

              </>

            ):(

              <>

                {/* =========================================
                    ADMIN HEADER
                ========================================= */}

                <div
                  className="sticky top-0 z-20 px-4 pt-4 pb-3"
                  style={{
                    ...glassBar,
                    borderBottom:
                      "1px solid rgba(255,255,255,.08)"
                  }}
                >

                  <div className="flex items-center justify-between gap-3">

                    <div className="min-w-0">
                      <div
                        className="text-[11px] font-semibold tracking-[.18em]"
                        style={{
                          color:theme.accent
                        }}
                      >
                        YÖNETİM
                      </div>
                      <h2 className="font-bold text-[22px] leading-tight">
                        {tabTitle}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      {statusPill}
                      <button
                        onClick={
                          requestCloseAdmin
                        }
                        aria-label="Paneli kapat"
                        className="liquid-button w-11 h-11 rounded-full glass flex items-center justify-center text-neutral-300"
                      >
                        <Icon type="x" size={19}/>
                      </button>
                    </div>

                  </div>

                  {tab!=="ayarlar"&&(
                    <div className="mt-3">
                      {storeSwitch}
                    </div>
                  )}

                </div>


                <div
                  className="flex-1 px-4 pt-4 pb-4"
                >

                  {/* =========================================
                      PRODUCTS
                  ========================================= */}

                  {tab==="urunler"&&(

                    <div
                      style={{
                        animation:
                          "fadeIn .22s ease"
                      }}
                    >

                      <label
                        className="flex items-center gap-2.5 h-12 rounded-xl px-3.5 mb-3 text-neutral-400"
                        style={{
                          background:
                            "rgba(255,255,255,.05)",
                          border:
                            "1px solid rgba(255,255,255,.08)"
                        }}
                      >
                        <Icon type="search" size={18}/>
                        <input
                          value={adminSearch}
                          onChange={e=>
                            setAdminSearch(
                              e.target.value
                            )
                          }
                          placeholder="Ürün ara"
                          aria-label="Ürün ara"
                          className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-white"
                        />
                        {adminSearch&&(
                          <button
                            onClick={()=>
                              setAdminSearch("")
                            }
                            aria-label="Aramayı temizle"
                            className="w-9 h-9 flex items-center justify-center"
                          >
                            <Icon type="x" size={16}/>
                          </button>
                        )}
                      </label>


                      {!adminQuery&&(

                        <>

                          <div
                            className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 mb-3"
                          >

                            {categories.map(category=>{

                              const active=
                                adminCategory?.id===category.id;

                              return(
                                <button
                                  key={category.id}
                                  onClick={()=>
                                    setAdminCatId(
                                      category.id
                                    )
                                  }
                                  className="liquid-button flex-shrink-0 h-10 px-4 rounded-full text-[13px] whitespace-nowrap"
                                  style={{
                                    fontWeight:
                                      active?700:500,
                                    color:
                                      active
                                      ?theme.accent
                                      :"#C4C4CC",
                                    background:
                                      active
                                      ?theme.accent+"1F"
                                      :"transparent",
                                    border:
                                      "1px solid "+
                                      (
                                        active
                                        ?theme.accent
                                        :"rgba(255,255,255,.12)"
                                      )
                                  }}
                                >
                                  {category.name||"Adsız"} · {(category.items||[]).length}
                                </button>
                              );

                            })}

                            <button
                              onClick={()=>{
                                const id=
                                  addCategory();
                                if(id){
                                  setAdminCatId(id);
                                }
                              }}
                              className="liquid-button flex-shrink-0 h-10 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap flex items-center gap-1.5 text-neutral-300"
                              style={{
                                border:
                                  "1px dashed rgba(255,255,255,.25)"
                              }}
                            >
                              <Icon type="plus" size={14}/>
                              Kategori
                            </button>

                          </div>


                          {adminCategory&&(

                            <div className="admin-section rounded-2xl p-2 mb-4 flex items-center gap-1.5">

                              <input
                                aria-label="Kategori adı"
                                className="admin-input flex-1 min-w-0"
                                style={{
                                  padding:"10px 12px",
                                  fontSize:"14px",
                                  fontWeight:600
                                }}
                                value={
                                  adminCategory.name
                                }
                                maxLength={60}
                                onChange={e=>
                                  renameCategory(
                                    adminCategory.id,
                                    e.target.value
                                  )
                                }
                              />

                              <button
                                onClick={()=>
                                  moveCategory(
                                    adminCategory.id,
                                    -1
                                  )
                                }
                                disabled={
                                  adminCategoryIndex<=0
                                }
                                aria-label="Kategoriyi öne al"
                                className="liquid-button w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center bg-neutral-800 disabled:opacity-20"
                              >
                                <Icon type="left" size={16}/>
                              </button>

                              <button
                                onClick={()=>
                                  moveCategory(
                                    adminCategory.id,
                                    1
                                  )
                                }
                                disabled={
                                  adminCategoryIndex>=
                                  categories.length-1
                                }
                                aria-label="Kategoriyi geriye al"
                                className="liquid-button w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center bg-neutral-800 disabled:opacity-20"
                              >
                                <Icon type="right" size={16}/>
                              </button>

                              <button
                                onClick={()=>{
                                  if(
                                    deleteCategory(
                                      adminCategory.id
                                    )
                                  ){
                                    setAdminCatId(null);
                                  }
                                }}
                                aria-label="Kategoriyi sil"
                                className="liquid-button w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center bg-red-950 text-red-400"
                              >
                                <Icon type="trash" size={15}/>
                              </button>

                            </div>

                          )}

                        </>

                      )}


                      {adminQuery&&(
                        <div className="text-xs text-neutral-400 mb-2">
                          {adminRows.length} sonuç
                        </div>
                      )}


                      {adminRows.length===0&&(
                        <div className="admin-section rounded-2xl p-6 text-center text-sm text-neutral-400">
                          {adminQuery
                            ?"Aramaya uyan ürün yok."
                            :categories.length===0
                            ?"Önce bir kategori ekle."
                            :"Bu kategoride henüz ürün yok."}
                        </div>
                      )}


                      <div className="flex flex-col gap-2">

                        {adminRows.map(({item,category})=>{

                          const total=
                            getProductTotal(item);

                          const parts=
                            normalizePrice(item.price)
                            .parts
                            .map(part=>part.name)
                            .filter(Boolean)
                            .join(" + ");

                          return(
                            <button
                              key={item.id}
                              onClick={()=>
                                openEdit(item.id)
                              }
                              className="liquid-button admin-section w-full rounded-2xl p-2.5 flex items-center gap-3 text-left min-h-[72px]"
                            >

                              <span
                                className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-neutral-500 overflow-hidden"
                                style={{
                                  background:
                                    "rgba(255,255,255,.06)"
                                }}
                              >
                                {item.image?(
                                  <img
                                    src={item.image}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                  />
                                ):(
                                  <Icon type="image" size={20}/>
                                )}
                              </span>

                              <span className="flex-1 min-w-0">
                                <span className="block text-[15px] font-semibold truncate">
                                  {item.name||"Adsız ürün"}
                                </span>
                                <span className="block text-xs text-neutral-400 truncate mt-0.5">
                                  {adminQuery
                                    ?category.name
                                    :item.dims||parts||"Ayrıntı yok"}
                                </span>
                              </span>

                              <span
                                className="text-sm font-semibold whitespace-nowrap"
                                style={{
                                  color:
                                    total===null
                                    ?"#A1A1AA"
                                    :theme.accent
                                }}
                              >
                                {total===null
                                  ?"Fiyat sor"
                                  :formatTL(total)}
                              </span>

                              <span className="text-neutral-500 flex-shrink-0">
                                <Icon type="right" size={18}/>
                              </span>

                            </button>
                          );

                        })}

                      </div>

                    </div>

                  )}


                  {/* =========================================
                      APPEARANCE
                  ========================================= */}

                  {tab==="gorunum"&&(

                    <div
                      style={{
                        animation:
                          "fadeIn .22s ease"
                      }}
                    >

                  {/* LOGO */}

                  <div
                    className="text-[10px] font-bold uppercase tracking-widest mb-3"
                    style={{
                      color:
                        theme.accent
                    }}
                  >

                    {store==="premium"
                      ?"Premium Logo"
                      :"Outlet Logo"}

                  </div>


                  <div
                    className="admin-section rounded-2xl p-4 mb-3 flex items-center justify-center min-h-[120px]"
                  >

                    {data.stores[store]?.logo?.src?(

                      <img
                        src={
                          data.stores[store].logo.src
                        }

                        alt="Logo"

                        loading="lazy"

                        decoding="async"

                        style={{

                          maxWidth:"100%",

                          maxHeight:100,

                          objectFit:"contain"

                        }}
                      />

                    ):(

                      <div className="text-xs text-neutral-500">
                        Logo eklenmedi
                      </div>

                    )}

                  </div>


                  <div className="flex gap-2 mb-4">

                    <button
                      disabled={busy}

                      onClick={()=>
                        logoRef.current?.click()
                      }

                      className="liquid-button flex-1 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 disabled:opacity-40"

                      style={{

                        background:
                          "rgba(255,255,255,.055)",

                        border:
                          "1px solid rgba(255,255,255,.10)"

                      }}
                    >

                      <Icon
                        type="upload"
                        size={14}
                      />

                      Logo Yükle

                    </button>


                    {data.stores[store]?.logo?.src&&(

                      <button
                        onClick={()=>
                          setPath(
                            [
                              "stores",
                              store,
                              "logo",
                              "src"
                            ],
                            null
                          )
                        }

                        className="liquid-button px-3 bg-red-950 text-red-400 rounded-xl"
                      >

                        <Icon
                          type="trash"
                          size={14}
                        />

                      </button>

                    )}


                    <input
                      ref={logoRef}

                      type="file"

                      accept="image/png,image/jpeg,image/webp"

                      className="hidden"

                      onChange={uploadLogo}
                    />

                  </div>


                  <AdminLabel>
                    Logo Boyutu —{" "}
                    {data.stores[store]?.logo?.size||110}px
                  </AdminLabel>


                  <input
                    type="range"

                    min="40"

                    max="260"

                    value={
                      data.stores[store]?.logo?.size||110
                    }

                    onChange={e=>
                      setPath(
                        [
                          "stores",
                          store,
                          "logo",
                          "size"
                        ],
                        Number(
                          e.target.value
                        )
                      )
                    }

                    className="w-full mb-4"
                  />


                  <AdminLabel>
                    Logo Konumu
                  </AdminLabel>


                  <div className="flex gap-2 mb-5">

                    {[
                      ["left","Sol"],
                      ["center","Orta"],
                      ["right","Sağ"]
                    ].map(
                      ([value,label])=>(

                        <button
                          key={value}

                          onClick={()=>
                            setPath(
                              [
                                "stores",
                                store,
                                "logo",
                                "position"
                              ],
                              value
                            )
                          }

                          className="liquid-button flex-1 py-2 rounded-lg text-xs"

                          style={{

                            background:
                              data.stores[store]?.logo?.position===value
                              ?theme.accent
                              :"rgba(255,255,255,.045)",

                            color:"#fff"

                          }}
                        >
                          {label}
                        </button>

                      )
                    )}

                  </div>


                  <div className="h-px bg-neutral-800 my-5"/>


                  {/* THEMES */}

                  <div
                    className="text-[10px] font-bold uppercase tracking-widest mb-3"
                    style={{
                      color:
                        theme.accent
                    }}
                  >
                    Hazır Temalar
                  </div>


                  <div
                    className="grid grid-cols-3 gap-2 mb-5"
                  >

                    {THEMES.map(item=>(

                      <button
                        key={item.id}

                        onClick={()=>
                          applyTheme(item)
                        }

                        className="liquid-button rounded-xl overflow-hidden border-2"

                        style={{

                          borderColor:
                            theme.bg===item.bg&&
                            theme.accent===item.accent
                            ?item.accent
                            :"#292524"

                        }}
                      >

                        <div
                          style={{

                            height:35,

                            background:
                              item.bg,

                            display:"flex",

                            alignItems:
                              "center",

                            justifyContent:
                              "center"

                          }}
                        >

                          <span
                            style={{

                              width:15,

                              height:15,

                              borderRadius:
                                "50%",

                              background:
                                item.accent

                            }}
                          />

                        </div>


                        <div
                          className="bg-neutral-900 py-1 text-[9px]"
                        >
                          {item.name}
                        </div>

                      </button>

                    ))}

                  </div>


                  <ColorInput
                    label="Arka Plan Rengi"

                    value={
                      theme.bg
                    }

                    onChange={value=>
                      setPath(
                        ["theme","bg"],
                        value
                      )
                    }
                  />


                  <ColorInput
                    label="Kart Rengi"

                    value={
                      theme.card
                    }

                    onChange={value=>
                      setPath(
                        ["theme","card"],
                        value
                      )
                    }
                  />


                  <ColorInput
                    label="Vurgu Rengi"

                    value={
                      theme.accent
                    }

                    onChange={value=>
                      setPath(
                        ["theme","accent"],
                        value
                      )
                    }
                  />


                  <ColorInput
                    label="Yazı Rengi"

                    value={
                      theme.text
                    }

                    onChange={value=>
                      setPath(
                        ["theme","text"],
                        value
                      )
                    }
                  />


                  <div className="flex gap-2 mb-5">

                    <button
                      disabled={busy}

                      onClick={()=>
                        bgRef.current?.click()
                      }

                      className="liquid-button flex-1 py-2.5 rounded-xl text-xs"

                      style={{

                        background:
                          "rgba(255,255,255,.055)",

                        border:
                          "1px solid rgba(255,255,255,.10)"

                      }}
                    >
                      Arka Plan Görseli
                    </button>


                    {theme.bgImage&&(

                      <button
                        onClick={()=>
                          setPath(
                            [
                              "theme",
                              "bgImage"
                            ],
                            null
                          )
                        }

                        className="liquid-button px-3 bg-red-950 text-red-400 rounded-xl"
                      >

                        <Icon
                          type="trash"
                          size={14}
                        />

                      </button>

                    )}


                    <input
                      ref={bgRef}

                      type="file"

                      accept="image/*"

                      className="hidden"

                      onChange={
                        uploadBackground
                      }
                    />

                  </div>


                  <AdminLabel>
                    Ürün Görsel Yüksekliği —{" "}
                    {data.cardImgSize}px
                  </AdminLabel>


                  <input
                    type="range"

                    min="100"

                    max="320"

                    value={
                      data.cardImgSize
                    }

                    onChange={e=>
                      setPath(
                        ["cardImgSize"],
                        Number(
                          e.target.value
                        )
                      )
                    }

                    className="w-full mb-5"
                  />

                    </div>

                  )}


                  {/* =========================================
                      SETTINGS
                  ========================================= */}

                  {tab==="ayarlar"&&(

                    <div
                      style={{
                        animation:
                          "fadeIn .22s ease"
                      }}
                    >

                  <label className="block mb-4">

                    <AdminLabel>
                      Site Adı
                    </AdminLabel>

                    <input
                      className="admin-input"

                      value={
                        data.siteName
                      }

                      onChange={e=>
                        setPath(
                          ["siteName"],
                          e.target.value
                        )
                      }
                    />

                  </label>


                  <label className="block mb-4">

                    <AdminLabel>
                      Üst Etiket
                    </AdminLabel>

                    <input
                      className="admin-input"

                      value={
                        data.eyebrow
                      }

                      onChange={e=>
                        setPath(
                          ["eyebrow"],
                          e.target.value
                        )
                      }
                    />

                  </label>


                  <label className="block mb-5">

                    <AdminLabel>
                      Telefon
                    </AdminLabel>

                    <input
                      className="admin-input"

                      value={
                        data.phone||""
                      }

                      onChange={e=>
                        setPath(
                          ["phone"],
                          e.target.value
                        )
                      }

                      placeholder="+90 5xx xxx xx xx"
                    />

                  </label>


                  <div className="h-px bg-neutral-800 my-5"/>


                  <div
                    className="text-[10px] font-bold uppercase tracking-widest mb-3"
                    style={{
                      color:
                        theme.accent
                    }}
                  >
                    Para Birimi
                  </div>


                  <div
                    className="admin-section rounded-2xl p-4 mb-5"
                  >

                    <div
                      className="text-xs text-neutral-400 mb-3"
                    >
                      Sitedeki fiyatlar TL olarak girilir.
                    </div>


                    <div
                      className="grid grid-cols-3 gap-2 mb-4"
                    >

                      {CURRENCIES.map(c=>(

                        <button
                          key={c.id}

                          onClick={()=>
                            setPath(
                              [
                                "currency",
                                "selected"
                              ],
                              c.id
                            )
                          }

                          className="liquid-button py-2.5 rounded-lg text-xs font-bold"

                          style={{

                            background:
                              currency.id===c.id
                              ?theme.accent
                              :"rgba(255,255,255,.04)",

                            color:
                              currency.id===c.id
                              ?" #fff"
                              :"#999",

                            border:
                              "1px solid "+
                              (
                                currency.id===c.id
                                ?theme.accent
                                :"#333"
                              )

                          }}
                        >
                          {c.symbol} {c.name}
                        </button>

                      ))}

                    </div>


                    <label className="block mb-3">

                      <AdminLabel>
                        1 USD = Kaç TL?
                      </AdminLabel>

                      <input
                        type="number"
                        step="0.01"

                        className="admin-input"

                        value={
                          data.currency.usdRate
                        }

                        onChange={e=>
                          setPath(
                            [
                              "currency",
                              "usdRate"
                            ],
                            e.target.value
                          )
                        }
                      />

                    </label>


                    <label className="block">

                      <AdminLabel>
                        1 EUR = Kaç TL?
                      </AdminLabel>

                      <input
                        type="number"
                        step="0.01"

                        className="admin-input"

                        value={
                          data.currency.eurRate
                        }

                        onChange={e=>
                          setPath(
                            [
                              "currency",
                              "eurRate"
                            ],
                            e.target.value
                          )
                        }
                      />

                    </label>

                  </div>


                  <div className="h-px bg-neutral-800 my-5"/>

                  <AdminLabel>
                    KVKK ve Gizlilik Metni
                  </AdminLabel>


                  <textarea
                    className="admin-input mb-1"

                    rows={6}

                    maxLength={8000}

                    value={
                      data.privacyText||""
                    }

                    onChange={e=>
                      setPath(
                        ["privacyText"],
                        e.target.value
                      )
                    }

                    placeholder={PRIVACY_DEFAULT}
                  />


                  <div className="text-[11px] text-neutral-500 mb-5">
                    Boş bırakılırsa varsayılan metin gösterilir. Metin, sayfanın altındaki "KVKK ve Gizlilik" bağlantısında açılır.
                  </div>


                  <AdminLabel>
                    Oturum
                  </AdminLabel>


                  <div className="flex items-center gap-2 mb-5">

                    <div className="flex-1 min-w-0 text-xs text-neutral-300 truncate">
                      {adminEmail||"Yönetici"}
                    </div>

                    <button
                      onClick={logout}

                      className="liquid-button px-4 py-2.5 rounded-xl text-xs text-neutral-300 glass"
                    >
                      Çıkış yap
                    </button>

                  </div>


                  <button
                    onClick={
                      resetDefault
                    }

                    className="liquid-button w-full py-2.5 rounded-xl text-xs text-neutral-400"

                    style={{

                      background:
                        "rgba(255,255,255,.035)",

                      border:
                        "1px solid rgba(255,255,255,.08)"

                    }}
                  >
                    Varsayılan Ayarlara Dön
                  </button>

                    </div>

                  )}

                </div>


                {/* =========================================
                    BOTTOM: ADD · SAVE · NAV
                ========================================= */}

                <div className="sticky bottom-0 z-20">

                  {tab==="urunler"&&!adminQuery&&adminCategory&&(

                    <div className="flex justify-end px-4 pb-3 pointer-events-none">
                      <button
                        onClick={()=>{
                          const id=
                            addItem(
                              adminCategory.id
                            );
                          openEdit(id);
                        }}
                        className="liquid-button pointer-events-auto h-14 px-5 rounded-full text-[15px] font-bold text-white flex items-center gap-2"
                        style={{
                          background:
                            theme.accent,
                          boxShadow:
                            "0 10px 26px rgba(0,0,0,.45)"
                        }}
                      >
                        <Icon type="plus" size={20}/>
                        Ürün Ekle
                      </button>
                    </div>

                  )}


                  {isDirty&&(

                    <div
                      className="mx-3 mb-2 rounded-2xl pl-4 pr-2 py-2 flex items-center gap-3"
                      style={{
                        background:
                          "rgba(36,30,12,.94)",
                        border:
                          "1px solid rgba(251,191,36,.35)"
                      }}
                    >
                      <span className="flex-1 min-w-0 text-sm text-amber-300">
                        Kaydedilmemiş değişiklikler var
                      </span>
                      <button
                        onClick={()=>
                          save({
                            close:false
                          })
                        }
                        disabled={
                          saving||
                          busy
                        }
                        className="liquid-button h-11 px-5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                        style={{
                          background:
                            theme.accent
                        }}
                      >
                        {saving
                          ?"Kaydediliyor…"
                          :"Kaydet"}
                      </button>
                    </div>

                  )}


                  <nav
                    className="grid grid-cols-3"
                    style={{
                      ...glassBar,
                      borderTop:
                        "1px solid rgba(255,255,255,.08)",
                      paddingBottom:
                        "env(safe-area-inset-bottom)"
                    }}
                  >
                    {[
                      ["urunler","Ürünler","grid"],
                      ["gorunum","Görünüm","palette"],
                      ["ayarlar","Ayarlar","settings"]
                    ].map(([id,label,icon])=>(
                      <button
                        key={id}
                        onClick={()=>
                          setTab(id)
                        }
                        aria-current={
                          tab===id
                          ?"page"
                          :undefined
                        }
                        className="h-16 flex flex-col items-center justify-center gap-1 text-xs"
                        style={{
                          color:
                            tab===id
                            ?theme.accent
                            :"#A1A1AA",
                          fontWeight:
                            tab===id
                            ?700
                            :500
                        }}
                      >
                        <Icon type={icon} size={21}/>
                        {label}
                      </button>
                    ))}
                  </nav>

                </div>

              </>

            )}

          </aside>

        </div>

        );

      })()}

    </div>

  );

}


/* =========================================================
   ADMIN LABEL
========================================================= */

function AdminLabel({
  children
}){

  return(

    <div
      style={{

        color:"#737373",

        fontSize:"10px",

        fontWeight:700,

        letterSpacing:".08em",

        textTransform:
          "uppercase",

        marginBottom:"6px"

      }}
    >
      {children}
    </div>

  );

}


/* =========================================================
   COLOR
========================================================= */

function ColorInput({
  label,
  value,
  onChange
}){

  return(

    <label
      className="flex items-center justify-between mb-3"
    >

      <span
        className="text-xs text-neutral-400"
      >
        {label}
      </span>


      <input
        type="color"

        value={
          value||
          "#000000"
        }

        onChange={e=>
          onChange(
            e.target.value
          )
        }

        className="w-9 h-9 rounded-lg border border-neutral-700 bg-transparent cursor-pointer"
      />

    </label>

  );

}


/* =========================================================
   START
========================================================= */

const root=
  document.getElementById("root");

if(root){

  ReactDOM
  .createRoot(root)
  .render(
    <App/>
  );

}

