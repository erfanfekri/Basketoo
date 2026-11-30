

/* دیتای فروشگاه تازه‌مارکت — نسخه‌ی جدید
   هر محصول: description (توضیح مختصر) و rating {score از ۵، count تعداد رأی}
   REVIEWS: فهرست نظرات عمومی که برای هر محصول به‌صورت تصادفی انتخاب می‌شود */

const CATEGORIES = [
  {"id":1,"name":"لبنیات","icon":"🥛","color":"hsl(36 55% 90%)"},
  {"id":2,"name":"نان و غلات","icon":"🍞","color":"hsl(72 55% 90%)"},
  {"id":3,"name":"پروتئین","icon":"🍗","color":"hsl(108 55% 90%)"},
  {"id":4,"name":"تنقلات","icon":"🍫","color":"hsl(144 55% 90%)"},
  {"id":5,"name":"کودک","icon":"👶🏻","color":"hsl(326, 100%, 92%)"},
  {"id":6,"name":"نوشیدنی","icon":"🧃","color":"hsl(216 55% 90%)"},
  {"id":7,"name":"حبوبات و خشکبار","icon":"🥜","color":"hsl(252 55% 90%)"},
  {"id":8,"name":"شوینده و بهداشتی","icon":"🧴","color":"hsl(288 55% 90%)"},
  {"id":9,"name":"کنسرو و پخت","icon":"🥫","color":"hsl(324 55% 90%)"}
];

const UPDATED_PRICES = {
  // لبنیات
  11: 115000,
  12: 185000,
  13: 145000,
  14: 110000,
  15: 55000,
  16: 165000,
  17: 65000,
  18: 175000,
  19: 125000,
  20: 220000,

  // نان و غلات
  21: 65000,
  25: 180000,
  26: 65000,
  27: 60000,
  123: 550000,
  124: 650000,
  125: 120000,
  126: 180000,
  127: 70000,

  // پروتئین
  36: 220000,
  37: 110000,
  40: 170000,

  // تنقلات
  45: 180000,
  41: 350000,
  42: 120000,
  43: 150000,
  44: 130000,
  46: 150000,
  47: 160000,
  48: 90000,
  49: 110000,
  50: 220000,

  // نوشیدنی
  51: 120000,
  52: 150000,
  53: 150000,
  54: 150000,
  61: 85000,
  62: 65000,
  64: 150000,
  65: 250000,
  66: 110000,
  67: 160000,
  70: 95000,

  // حبوبات، خشکبار و مواد غذایی
  78: 650000,
  92: 85000,
  93: 150000,
  94: 350000,
  95: 100000,
  96: 180000,
  98: 150000,
  99: 140000,
  100: 180000,
  103: 450000,
  104: 350000,
  105: 160000,
  106: 220000,
  107: 300000,
  112: 160000,
  113: 250000,
  114: 180000,

  // خشکبار
  108: 850000,
  109: 650000,
  110: 350000,
  111: 400000,
  120: 150000,
  121: 150000,
  122: 250000,

  // شوینده و بهداشتی
  81: 180000,
  82: 65000,
  83: 250000,
  84: 85000,
  85: 110000,
  86: 150000,
  87: 220000,
  88: 95000,
  89: 120000,
  115: 550000,
  116: 350000,
  117: 220000,
  118: 350000,
  119: 450000
};

const PRODUCTS = [
  {"id":11,"category":1,"name":"شیر بدون لاکتوز","image":"./images/milk.jpeg","price":142000,"unit":"لیتر","discount":0,"description":"شیر پاستوریزه بدون لاکتوز با طعمی ملایم، مناسب افرادی که به لاکتوز حساسیت دارند.","rating":{"score":4.1,"count":59}},
  {"id":12,"category":1,"name":"پنیر president","image":"./images/cheese.jpeg","price":75000,"unit":"بسته","discount":0,"description":"پنیر با طعم ملایم و بافت نرم، مناسب صبحانه و ساندویچ.","rating":{"score":4.7,"count":155}},
  {"id":13,"category":1,"name":"پنیر موزارلا","image":"./images/mozzarella.jpeg","price":48000,"unit":"بسته","discount":0,"description":"پنیر کش‌دار و ملایم، انتخاب اصلی برای پیتزا و غذاهای فرنگی.","rating":{"score":4.5,"count":269}},
  {"id":14,"category":1,"name":"کره پاستوریزه","image":"./images/butter.jpeg","price":90000,"unit":"بسته","discount":0,"description":"کره‌ی پاستوریزه با طعم خامه‌ای، مناسب صبحانه و پخت‌وپز.","rating":{"score":3.9,"count":80}},
  {"id":15,"category":1,"name":"Mis دوغ","image":"./images/ayran.jpeg","price":30000,"unit":"بطری","discount":0,"description":"دوغ خنک و ترش‌مزه، همراهی عالی برای غذاهای گرم.","rating":{"score":4.8,"count":187}},
  {"id":16,"category":1,"name":"ماست یونانی","image":"./images/yogurt.jpeg","price":130000,"unit":"بسته","discount":0,"description":"ماست غلیظ و کم‌آب به سبک یونانی، مناسب صبحانه و میان‌وعده.","rating":{"score":4.5,"count":28}},
  {"id":17,"category":1,"name":"nesquik شیر کاکائو","image":"./images/nesquick.jpeg","price":36000,"unit":"پاکت","discount":0,"description":"شیر کاکائویی خوش‌طعم، دوست‌داشتنی برای کودکان و نوجوانان.","rating":{"score":3.6,"count":80}},
  {"id":18,"category":1,"name":"بستنی وانیلی","image":"./images/icecream2.jpeg","price":85000,"unit":"بسته","discount":0,"description":"بستنی خامه‌ای با طعم وانیل، مناسب دسر و دورهمی.","rating":{"score":3.6,"count":270}},
  {"id":19,"category":1,"name":"بستنی کوکی","image":"./images/icecream.jpeg","price":40000,"unit":"بسته","discount":0,"description":"بستنی با تکه‌های کوکی؛ ترکیبی شیرین و ترد.","rating":{"score":4,"count":125}},
  {"id":20,"category":1,"name":"پنیر پیتزا","image":"./images/pizzacheese.jpeg","price":120000,"unit":"بسته","discount":0,"description":"پنیر پیتزا با خاصیت کشی عالی، مناسب انواع پیتزا و لازانیا.","rating":{"score":4.9,"count":304}},
  {"id":21,"category":2,"name":"نان تست","image":"./images/toast.jpeg","price":35000,"unit":"بسته","discount":0,"description":"نان تست نرم و آماده‌ی مصرف برای صبحانه و ساندویچ‌های سریع.","rating":{"score":4,"count":95}},
  {"id":25,"category":2,"name":"جو دوسر Quaker","image":"./images/Quaker.jpeg","price":65000,"unit":"بسته","discount":0,"description":"جو دوسر کامل برای یک صبحانه‌ی سالم، قابل مصرف با شیر یا ماست.","rating":{"score":4.3,"count":222}},
  {"id":26,"category":2,"name":"ماکارونی spaghetti","image":"./images/spaghetti.jpeg","price":30000,"unit":"بسته","discount":0,"description":"اسپاگتی با پخت یکنواخت که با انواع سس‌ها ست می‌شود.","rating":{"score":4.5,"count":239}},
  {"id":27,"category":2,"name":"ماکارونی spaghetti","image":"./images/spagettiThin.jpeg","price":28000,"unit":"بسته","discount":0,"description":"اسپاگتی نازک با زمان پخت کوتاه، مناسب سس‌های سبک.","rating":{"score":4.7,"count":16}},
  {"id":36,"category":3,"name":"Evergood سوسیس","image":"./images/evergood.jpeg","price":110000,"unit":"بسته","discount":0,"description":"سوسیس آماده‌ی مصرف، مناسب صبحانه و ساندویچ.","rating":{"score":4.1,"count":107}},
  {"id":37,"category":3,"name":"ماکارونی farfalle","image":"./images/farfalle.jpeg","price":90000,"unit":"بسته","discount":0,"description":"ماکارونی پاپیونی با ظاهری جذاب، مناسب سالاد و غذاهای خانوادگی.","rating":{"score":4,"count":129}},
  {"id":40,"category":3,"name":"Rio ماهی تن","image":"./images/rio.jpeg","price":85000,"unit":"قوطی","discount":0,"description":"ماهی تن آماده‌ی مصرف، مناسب سالاد و ساندویچ.","rating":{"score":4.8,"count":84}},
  {"id":45,"category":4,"name":"شکلات Milka","image":"./images/milka.jpeg","price":55000,"unit":"بسته","discount":30,"description":"شکلات شیری با طعمی ملایم و بافتی نرم.","rating":{"score":3.7,"count":213}},
  {"id":41,"category":4,"name":"شکلات Ferrero Rocher","image":"./images/FerreroRocher.jpeg","price":55000,"unit":"بسته","discount":30,"description":"شکلات فندقی با لایه‌ی ترد؛ مناسب هدیه و مهمانی.","rating":{"score":4.8,"count":134}},
  {"id":42,"category":4,"name":"اسنک takis","image":"./images/takis.jpeg","price":30000,"unit":"بسته","discount":35,"description":"اسنک ذرتی فرفری با طعم تند و ترش.","rating":{"score":4.7,"count":60}},
  {"id":43,"category":4,"name":"چیپس Lays","image":"./images/lays.jpeg","price":40000,"unit":"بسته","discount":40,"description":"چیپس سیب‌زمینی ترد و خوش‌نمک.","rating":{"score":4.6,"count":155}},
  {"id":44,"category":4,"name":"چیپس Doritos ","image":"./images/doritos.jpeg","price":25000,"unit":"بسته","discount":45,"description":"چیپس ذرتی مثلثی با طعمی پرادویه.","rating":{"score":4.1,"count":18}},
  {"id":46,"category":4,"name":"بیسکوییت Digestives","image":"./images/Digestives.jpeg","price":60000,"unit":"بسته","discount":30,"description":"بیسکویت سبوس‌دار و ترد؛ همراهی مناسب برای چای.","rating":{"score":3.9,"count":152}},
  {"id":47,"category":4,"name":"بیسکوییت lotus","image":"./images/biscoff.jpeg","price":45000,"unit":"بسته","discount":35,"description":"بیسکویت کاراملی ترد؛ همراه عالی چای و قهوه.","rating":{"score":3.8,"count":208}},
  {"id":48,"category":4,"name":"بیسکوییت OREO","image":"./images/oreo.jpeg","price":15000,"unit":"بسته","discount":40,"description":"بیسکویت کاکائویی با کرم وانیلی.","rating":{"score":4.8,"count":198}},
  {"id":49,"category":4,"name":" کروسان 7DAYS","image":"./images/7DAYS.jpeg","price":35000,"unit":"بسته","discount":45,"description":"کروسان نرم و پرشده، میان‌وعده‌ای سریع.","rating":{"score":4.8,"count":44}},
  {"id":50,"category":4,"name":"چیپس pringles","image":"./images/pringles.jpeg","price":38000,"unit":"بسته","discount":50,"description":"چیپس سیب‌زمینی ورقه‌ای در بسته‌ی استوانه‌ای؛ ترد و یکدست.","rating":{"score":4.2,"count":88}},
  {"id":51,"category":6,"name":"انرژی‌زا Redbull","image":"./images/redbull.jpeg","price":48000,"unit":"قوطی","discount":30,"description":"نوشیدنی انرژی‌زا با طعمی خاص. مصرف برای کودکان و بانوان باردار توصیه نمی‌شود.","rating":{"score":4.6,"count":28}},
  {"id":52,"category":6,"name":"انرژی‌زا Monster classic","image":"./images/monster1.jpeg","price":50000,"unit":"قوطی","discount":35,"description":"نوشیدنی انرژی‌زای کلاسیک با طعمی پرانرژی. مصرف برای کودکان و بانوان باردار توصیه نمی‌شود.","rating":{"score":4.5,"count":311}},
  {"id":53,"category":6,"name":"انرژی‌زا Monster","image":"./images/monster2.jpeg","price":50000,"unit":"قوطی","discount":40,"description":"نوشیدنی انرژی‌زا با طعم میوه‌ای. مصرف برای کودکان و بانوان باردار توصیه نمی‌شود.","rating":{"score":4.1,"count":130}},
  {"id":54,"category":6,"name":"انرژی‌زا Monster Doctor","image":"./images/monster3.jpeg","price":50000,"unit":"قوطی","discount":40,"description":"نوشیدنی انرژی‌زا با طعمی متفاوت. مصرف برای کودکان و بانوان باردار توصیه نمی‌شود.","rating":{"score":3.6,"count":62}},
  {"id":61,"category":6,"name":"نوشابه فانتا","image":"./images/fanta.jpeg","price":45000,"unit":"بطری","discount":0,"description":"نوشابه‌ی گازدار با طعم پرتقالی؛ خنک مصرف شود.","rating":{"score":4,"count":232}},
  {"id":62,"category":6,"name":"نوشابه کولا","image":"./images/cola.jpeg","price":28000,"unit":"قوطی","discount":0,"description":"نوشابه‌ی گازدار کولا، بهتر است خنک سرو شود.","rating":{"score":4.6,"count":173}},
  {"id":64,"category":6,"name":"آیس تی Lipton","image":"./images/lipton.jpeg","price":78000,"unit":"بسته","discount":0,"description":"آیس‌تی با طعم میوه‌ای، تازه و خنک.","rating":{"score":4.6,"count":303}},
  {"id":65,"category":6,"name":"قهوه موکا Starbucks","image":"./images/starbucks.jpeg","price":140000,"unit":"بسته","discount":0,"description":"قهوه‌ی موکا با طعم شکلات و قهوه.","rating":{"score":4.6,"count":134}},
  {"id":66,"category":6,"name":"آب معدنیevian","image":"./images/evian.jpeg","price":62000,"unit":"بطری","discount":0,"description":"آب معدنی طبیعی با طعمی ملایم.","rating":{"score":3.8,"count":310}},
  {"id":67,"category":6,"name":"قهوه starbucks latte","image":"./images/starbucks2.jpeg","price":55000,"unit":"بسته","discount":0,"description":"قهوه‌ی لاته‌ی آماده‌ی نوشیدن؛ نرم و شیری.","rating":{"score":4.4,"count":100}},
  {"id":70,"category":6,"name":"Snapple آب‌سیب","image":"./images/applejuice.jpeg","price":40000,"unit":"بطری","discount":0,"description":"آب‌سیب با طعمی شیرین و ملایم.","rating":{"score":4.2,"count":224}},
  {"id":78,"category":9,"name":"عسل طبیعی rowse","image":"./images/rowse.jpeg","price":350000,"unit":"بسته","discount":0,"description":"عسل طبیعی با طعمی شیرین و روان، مناسب صبحانه.","rating":{"score":4.1,"count":204}},
  {"id":81,"category":8,"name":" قرص ظرفشویی Finish","image":"./images/finish.jpeg","price":55000,"unit":"بطری","discount":0,"description":"قرص ظرفشویی برای شست‌وشوی مؤثر ظروف.","rating":{"score":4.1,"count":140}},
  {"id":82,"category":8,"name":"صابون Dove","image":"./images/dove2.jpeg","price":20000,"unit":"عدد","discount":0,"description":"صابون ملایم با فرمول مرطوب‌کننده.","rating":{"score":4.5,"count":170}},
  {"id":83,"category":8,"name":"Ariel مایع لباسشویی","image":"./images/Ariel.jpeg","price":120000,"unit":"بسته","discount":0,"description":"مایع لباسشویی با قدرت لکه‌بری و رایحه‌ی ماندگار.","rating":{"score":3.9,"count":107}},
  {"id":84,"category":8,"name":"کرم نرم کننده nivea","image":"./images/nivea.jpeg","price":15000,"unit":"بسته","discount":0,"description":"کرم مرطوب‌کننده‌ی ملایم برای مراقبت روزانه از پوست.","rating":{"score":3.9,"count":263}},
  {"id":85,"category":8,"name":"خمیردندان colgate","image":"./images/colgate.jpeg","price":45000,"unit":"عدد","discount":0,"description":"خمیردندان برای حفظ بهداشت دهان و دندان.","rating":{"score":4.1,"count":255}},
  {"id":86,"category":8,"name":"خودتراش Gillette","image":"./images/gillette.jpeg","price":65000,"unit":"بسته","discount":0,"description":"خودتراش برای اصلاحی راحت و تمیز.","rating":{"score":4,"count":109}},
  {"id":87,"category":8,"name":"شامپو Dove","image":"./images/dove.jpeg","price":95000,"unit":"بطری","discount":0,"description":"شامپوی ملایم برای نرمی و مراقبت از مو.","rating":{"score":4.8,"count":98}},
  {"id":88,"category":8,"name":"مایع دستشویی softsoap","image":"./images/softsoap.jpeg","price":40000,"unit":"بطری","discount":0,"description":"مایع دستشویی ملایم با کف مناسب.","rating":{"score":4.7,"count":165}},
  {"id":89,"category":8,"name":"شیشه‌پاک‌کن vanish","image":"./images/vanish.jpeg","price":38000,"unit":"بطری","discount":0,"description":"شیشه‌پاک‌کن برای براق‌کردن شیشه و سطوح صاف.","rating":{"score":4.9,"count":22}},
  {"id":92,"category":9,"name":" mutti رب گوجه","image":"./images/mutti.jpeg","price":30000,"unit":"قوطی","discount":0,"description":"رب گوجه‌ی غلیظ با طعم طبیعی؛ مناسب سس و خورش.","rating":{"score":4,"count":260}},
  {"id":93,"category":9,"name":"Rio کنسرو ماهی","image":"./images/rio.jpeg","price":70000,"unit":"قوطی","discount":0,"description":"کنسرو ماهی آماده‌ی مصرف با طعمی خوش.","rating":{"score":3.9,"count":187}},
  {"id":94,"category":9,"name":"روغن زیتون","image":"./images/olive.jpeg","price":120000,"unit":"بطری","discount":0,"description":"روغن زیتون مناسب سالاد و پخت‌وپز سبک.","rating":{"score":4.4,"count":289}},
  {"id":95,"category":9,"name":"cup noodleنودل آماده","image":"./images/noddle2.jpeg","price":42000,"unit":"قوطی","discount":0,"description":"نودل فوری در لیوان؛ فقط با آب داغ آماده می‌شود.","rating":{"score":4.7,"count":95}},
  {"id":96,"category":9,"name":"پک ۵ عددی نودل","image":"./images/noddle3.jpeg","price":70000,"unit":"بسته","discount":0,"description":"بسته‌ی ۵ عددی نودل فوری برای وعده‌های سریع.","rating":{"score":4.1,"count":284}},
  {"id":98,"category":9,"name":"سس فلفل Tabasco","image":"./images/tabasco.jpeg","price":35000,"unit":"بسته","discount":0,"description":"سس فلفل تند با طعمی غلیظ؛ چند قطره کافی است.","rating":{"score":4,"count":142}},
  {"id":99,"category":9,"name":"سس سویا","image":"./images/soysauce.jpeg","price":45000,"unit":"قوطی","discount":0,"description":"سس سویای پرطعم، مناسب غذاهای آسیایی.","rating":{"score":4.7,"count":18}},
  {"id":100,"category":9,"name":"سس کچاپ Heinz","image":"./images/Heinz.jpeg","price":38000,"unit":"بطری","discount":0,"description":"سس کچاپ با طعم ملایم گوجه‌فرنگی.","rating":{"score":4.8,"count":226}},
  {"id":103,"category":9,"name":"Green Asparagus American Green","image":"./images/Green Asparagus American Green.jpeg","price":280000,"unit":"بسته","discount":0,"description":"مارچوبه‌ی سبز کنسروی، مناسب سالاد و غذاهای گوشتی.","rating":{"score":4.8,"count":30}},
  {"id":104,"category":9,"name":"American Garden Relish Sweet Diced","image":"./images/American Garden Relish Sweet Diced.jpeg","price":185000,"unit":"شیشه","discount":0,"description":"ترشی ریزشده‌ی شیرین، مناسب همبرگر و هات‌داگ.","rating":{"score":4.8,"count":276}},
  {"id":105,"category":9,"name":"Green Giant Sweet Corn","image":"./images/Green Giant Sweet Corn.jpeg","price":95000,"unit":"قوطی","discount":0,"description":"ذرت شیرین کنسروی آماده برای سالاد و غذا.","rating":{"score":3.7,"count":199}},
  {"id":106,"category":9,"name":"Bonduelle Champignons Sliced","image":"./images/Bonduelle Champignons Sliced.jpeg","price":120000,"unit":"قوطی","discount":0,"description":"قارچ ورقه‌شده‌ی کنسروی و آماده‌ی استفاده.","rating":{"score":4.3,"count":80}},
  {"id":107,"category":9,"name":"Crespo Green Olives Stuffed with Pimento","image":"./images/Crespo Green Olives Stuffed with Pimento.jpeg","price":165000,"unit":"شیشه","discount":0,"description":"زیتون سبز با مغز فلفل دلمه‌ای، مناسب پیش‌غذا.","rating":{"score":4.2,"count":61}},
  {"id":108,"category":7,"name":"Wonderful Pistachios","image":"./images/Wonderful Pistachios.jpeg","price":450000,"unit":"بسته","discount":0,"description":"پسته‌ی برشته، مناسب میان‌وعده و مهمانی.","rating":{"score":4.1,"count":117}},
  {"id":109,"category":7,"name":"Sahale Snacks Honey Cinnamon Cashews","image":"./images/Sahale Snacks Honey Cinnamon Cashews.jpeg","price":320000,"unit":"بسته","discount":0,"description":"بادام هندی با عسل و دارچین؛ میان‌وعده‌ای خوش‌طعم.","rating":{"score":4.8,"count":44}},
  {"id":110,"category":7,"name":"Ocean Spray Dried Cranberries","image":"./images/Ocean Spray Dried Cranberries.jpeg","price":210000,"unit":"بسته","discount":0,"description":"کرن‌بری خشک‌شده، مناسب سالاد، صبحانه و میان‌وعده.","rating":{"score":4.5,"count":241}},
  {"id":111,"category":7,"name":"Forest Feast Tropical Dried Fruit","image":"./images/Forest Feast Tropical Dried Fruit.jpeg","price":195000,"unit":"بسته","discount":0,"description":"مخلوط میوه‌ی خشک گرمسیری؛ شیرین و خوش‌رنگ.","rating":{"score":4.5,"count":44}},
  {"id":112,"category":9,"name":"Bonduelle Green Peas","image":"./images/Bonduelle Green Peas.jpeg","price":110000,"unit":"قوطی","discount":0,"description":"نخودفرنگی کنسروی و آماده‌ی مصرف.","rating":{"score":3.7,"count":51}},
  {"id":113,"category":9,"name":"Ardo Frozen Broccoli","image":"./images/Ardo Frozen Broccoli.jpeg","price":145000,"unit":"بسته","discount":0,"description":"بروکلی منجمد؛ سریع و آماده‌ی پخت.","rating":{"score":4.6,"count":289}},
  {"id":114,"category":9,"name":"Birds Eye Garden Peas","image":"./images/Birds Eye Garden Peas.jpeg","price":98000,"unit":"بسته","discount":0,"description":"نخودفرنگی منجمد برای پلو و انواع خوراک.","rating":{"score":4.6,"count":250}},
  {"id":115,"category":8,"name":"Ariel Original Washing Powder","image":"./images/Ariel Original Washing Powder.jpeg","price":380000,"unit":"بسته","discount":0,"description":"پودر لباسشویی با قدرت لکه‌بری بالا.","rating":{"score":4.3,"count":53}},
  {"id":116,"category":8,"name":"Lenor Spring Awakening Fabric Softener","image":"./images/Lenor Spring Awakening Fabric Softener.jpeg","price":220000,"unit":"بطری","discount":0,"description":"نرم‌کننده‌ی لباس با رایحه‌ی بهاری.","rating":{"score":4.7,"count":262}},
  {"id":117,"category":8,"name":"Andrex Classic Clean Toilet Tissue","image":"./images/Andrex Classic Clean Toilet Tissue.jpeg","price":130000,"unit":"بسته","discount":0,"description":"دستمال توالت نرم و جاذب.","rating":{"score":4.5,"count":53}},
  {"id":118,"category":8,"name":"Pantene Pro-V Shampoo","image":"./images/Pantene Pro-V Shampoo.jpeg","price":190000,"unit":"بطری","discount":0,"description":"شامپوی مراقبتی برای موی نرم و درخشان.","rating":{"score":4.2,"count":160}},
  {"id":119,"category":8,"name":"Fairy Platinum Dishwasher Tablets","image":"./images/Fairy Platinum Dishwasher Tablets.jpeg","price":250000,"unit":"بسته","discount":0,"description":"قرص ظرفشویی برای ظروفی براق و تمیز.","rating":{"score":4,"count":58}},
  {"id":120,"category":7,"name":"Goya Black Beans","image":"./images/Goya Black Beans.jpeg","price":85000,"unit":"قوطی","discount":0,"description":"لوبیای سیاه پخته‌ی کنسروی و آماده‌ی مصرف.","rating":{"score":4.6,"count":199}},
  {"id":121,"category":7,"name":"Goya Chick Peas","image":"./images/Goya Chick Peas.jpeg","price":85000,"unit":"قوطی","discount":0,"description":"نخود پخته‌ی کنسروی، مناسب حمص و سالاد.","rating":{"score":3.7,"count":109}},
  {"id":122,"category":7,"name":"Biona Organic Lentils","image":"./images/Biona Organic Lentils.jpeg","price":140000,"unit":"قوطی","discount":0,"description":"عدس ارگانیک کنسروی، آماده‌ی استفاده در سوپ و سالاد.","rating":{"score":4.9,"count":124}},
  {"id":123,"category":2,"name":"Tilda Pure Basmati Rice","image":"./images/Tilda Pure Basmati Rice.jpeg","price":280000,"unit":"بسته","discount":0,"description":"برنج باسماتی بلنددانه و خوش‌عطر.","rating":{"score":3.6,"count":199}},
  {"id":124,"category":2,"name":"Lundberg Organic Brown Rice","image":"./images/Lundberg Organic Brown Rice.jpeg","price":320000,"unit":"بسته","discount":0,"description":"برنج قهوه‌ای ارگانیک و پرفیبر.","rating":{"score":3.7,"count":54}},
  {"id":125,"category":2,"name":"C&H Pure Cane Sugar","image":"./images/C&H Pure Cane Sugar.jpeg","price":75000,"unit":"بسته","discount":0,"description":"شکر نیشکر خالص برای چای و شیرینی‌پزی.","rating":{"score":3.8,"count":251}},
  {"id":126,"category":2,"name":"King Arthur All-Purpose Flour","image":"./images/King Arthur All-Purpose Flour.jpg","price":110000,"unit":"بسته","discount":0,"description":"آرد همه‌کاره، مناسب نان و شیرینی.","rating":{"score":4.6,"count":243}},
  {"id":127,"category":2,"name":"Alsa Baking Powder","image":"./images/Alsa Baking Powder.jpg","price":45000,"unit":"بسته","discount":0,"description":"بیکینگ‌پودر برای پف‌کردن کیک و شیرینی.","rating":{"score":3.7,"count":175}}
];
PRODUCTS.forEach(product => {
  if (Object.hasOwn(UPDATED_PRICES, product.id)) {
    product.price = UPDATED_PRICES[product.id];
  }
});

const REVIEWS = [
  {"id":1,"name":"علی","date":"۱۴۰۵/۰۸/۲۱","rating":5,"text":"عالی بود، دقیقاً مطابق توضیحات و بسته‌بندی سالم رسید."},
  {"id":2,"name":"مریم","date":"۱۴۰۵/۰۸/۱۹","rating":5,"text":"کیفیت خیلی خوب بود و سریع تحویل گرفتم. حتماً دوباره خرید می‌کنم."},
  {"id":3,"name":"رضا","date":"۱۴۰۵/۰۸/۱۸","rating":4,"text":"قیمت مناسب و کیفیت خوب؛ راضی هستم."},
  {"id":4,"name":"نیلوفر","date":"۱۴۰۵/۰۸/۱۷","rating":5,"text":"تاریخ انقضای مناسبی داشت و تازه بود."},
  {"id":5,"name":"حسین","date":"۱۴۰۵/۰۸/۱۶","rating":4,"text":"برای مصرف روزانه گزینه‌ی خوبی است."},
  {"id":6,"name":"سحر","date":"۱۴۰۵/۰۸/۱۵","rating":3,"text":"محصول خوب بود اما بسته‌بندی می‌توانست محکم‌تر باشد."},
  {"id":7,"name":"کیانا","date":"۱۴۰۵/۰۸/۱۴","rating":5,"text":"همیشه از اینجا همین را می‌خرم و هیچ‌وقت ناامید نشدم."},
  {"id":8,"name":"محمد","date":"۱۴۰۵/۰۸/۱۳","rating":4,"text":"ارزش خرید دارد، به دوستانم هم پیشنهاد دادم."},
  {"id":9,"name":"الهام","date":"۱۴۰۵/۰۸/۱۲","rating":3,"text":"معمولی بود، نه بد و نه خیلی عالی."},
  {"id":10,"name":"امیر","date":"۱۴۰۵/۰۸/۱۱","rating":5,"text":"بهتر از انتظارم بود و سفارش خیلی سریع رسید."},
  {"id":11,"name":"زهرا","date":"۱۴۰۵/۰۸/۱۰","rating":4,"text":"کیفیتش در حد انتظار است و قیمتش هم منصفانه."},
  {"id":12,"name":"پارسا","date":"۱۴۰۵/۰۸/۰۹","rating":4,"text":"بسته‌بندی تمیز و مرتب بود."},
  {"id":13,"name":"فاطمه","date":"۱۴۰۵/۰۸/۰۸","rating":5,"text":"خانواده‌ام خیلی دوست داشتند، قطعاً دوباره سفارش می‌دهم."},
  {"id":14,"name":"سینا","date":"۱۴۰۵/۰۸/۰۷","rating":3,"text":"کمی گران‌تر از انتظارم بود، ولی کیفیت قابل قبول است."},
  {"id":15,"name":"مهسا","date":"۱۴۰۵/۰۸/۰۶","rating":5,"text":"تازه و سالم رسید؛ ممنون از تازه‌مارکت."},
  {"id":16,"name":"بهزاد","date":"۱۴۰۵/۰۸/۰۵","rating":4,"text":"همان چیزی بود که می‌خواستم، ارسال هم به موقع بود."},
  {"id":17,"name":"ندا","date":"۱۴۰۵/۰۸/۰۴","rating":5,"text":"طعم و کیفیت عالی؛ پیشنهاد می‌کنم."},
  {"id":18,"name":"کاوه","date":"۱۴۰۵/۰۸/۰۳","rating":2,"text":"انتظار بیشتری داشتم، اما پشتیبانی خوب پاسخ داد."},
  {"id":19,"name":"لیلا","date":"۱۴۰۵/۰۸/۰۲","rating":4,"text":"خوب بود و از خریدم راضی‌ام."},
  {"id":20,"name":"آرش","date":"۱۴۰۵/۰۸/۰۱","rating":5,"text":"سریع، تازه و با قیمت مناسب؛ ۱۰ از ۱۰!"}
];

/* انتخاب تصادفی نظرات برای یک محصول.
   - نظرها نزدیک به امتیاز محصول (±۱ ستاره) انتخاب می‌شوند تا با امتیاز کلی تناقض نداشته باشند.
   - با seed ثابت (شناسه‌ی محصول) کار می‌کند؛ پس با رفرش صفحه نظرات عوض نمی‌شوند.
   - اگر هر بار نظرات متفاوتی می‌خواهید، پارامتر stable را false بدهید. */
function getProductReviews(productId, count = 3, stable = true) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return [];
  const target = Math.round(product.rating.score);
  let pool = REVIEWS.filter(r => Math.abs(r.rating - target) <= 1);
  if (pool.length < count) pool = [...REVIEWS];

  let seed = productId * 2654435761;
  const rand = stable
    ? () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
              t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    : Math.random;

  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, count);
};

if (typeof window !== 'undefined') {
    window.CATEGORIES = CATEGORIES;
    window.PRODUCTS = PRODUCTS;
    window.REVIEWS = REVIEWS;
    window.getProductReviews = getProductReviews;
};