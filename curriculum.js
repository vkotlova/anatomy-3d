// Each row links a printed label or an additional study entry to a stable atlas key.
// Text after | is a historical label, search synonym or an explanation.
export const hipParts=[
 ['Лобковая кость','Pubis','Передняя часть тазовой кости. Найди верхнюю и нижнюю ветви и симфизиальную поверхность.'],
 ['Седалищная кость','Ischium','Задненижняя часть тазовой кости. Найди тело, ветвь и седалищный бугор.'],
 ['Подвздошная кость','Ilium','Верхняя часть тазовой кости. Найди крыло и подвздошный гребень.']
];
export function pelvis(arr){
 return hipParts.map(([name,part,desc])=>({name,part,desc,base:part,items:arr.filter(s=>s.base==='Hip bone'&&s.meshes.some(m=>m.userData.hipPart===part))})).filter(g=>g.items.length);
}
const collections=[
 ['Грудина',/^(Manubrium of sternum|Body of sternum|Xiphoid process)$/],
 ['Рёбра',/^\w+ rib$/],
 ['Нижний край грудной клетки',/^Costal cartilage of (seventh|eighth|ninth|tenth) rib$|^(Eleventh|Twelfth) rib$|^Xiphoid process$/,'Показаны структуры вдоль нижней границы грудной клетки. Сам контур отдельно не выделен.'],
 ['Хрящи гортани',/^(Thyroid|Cricoid) cartilage$/,'Щитовидный и перстневидный хрящи. На рисунке область гортани подписана обобщённо.'],
 ['Проксимальные фаланги кисти',/^Proximal phalanx of .* hand$/],
 ['Средние фаланги кисти',/^Middle phalanx of .* hand$/],
 ['Дистальные фаланги кисти',/^Distal phalanx of .* hand$/],
 ['Межрёберные мышцы',/ intercostal muscles$/],
 ['Грудопоясничная фасция',/ layer of thoracolumbar fascia$/],
 ['Латеральная часть мышцы, выпрямляющей позвоночник',/^Iliocostalis (lumborum|thoracis) muscle$/,'Подвздошно-рёберная мышца, поясничная и грудная части.'],
 ['Медиальная часть мышцы, выпрямляющей позвоночник',/^Spinalis thoracis muscle$/,'В грудном отделе показана остистая мышца груди.']
];
export function sets(arr){return collections.map(([name,re,desc])=>({name,desc,base:'set:'+name,items:arr.filter(s=>re.test(s.base))})).filter(g=>g.items.length)}
export const pages={
 leg:`Лобковая кость|лобок, лонная кость, os pubis
Седалищная кость|os ischii
Подвздошная кость|os ilium
Hip bone
Вертлужная впадина
Tibia
Медиальный мыщелок бедренной кости
Латеральный мыщелок бедренной кости
Малый вертел бедренной кости
Coccyx`,
 14:`Clavicle
Manubrium of sternum|рукоять грудины
Грудина
Scapula
Акромион|акромиальный отросток
Клювовидный отросток
Суставная впадина лопатки|суставная впадина
Латеральный край лопатки|подмышечный край
Медиальный край лопатки|позвоночный край
Нижний угол лопатки
Ость лопатки
Humerus
Головка плечевой кости
Большой бугор плечевой кости
Малый бугор плечевой кости
Прикрепление мышц спины к плечевой кости — широчайшая мышца спины|прикрепление мышц спины
Прикрепление грудных мышц к плечевой кости — большая грудная мышца|прикрепление грудных мышц
Дельтовидная бугристость|прикрепление дельтовидной мышцы
Латеральный надмыщелок плечевой кости|боковой мыщелок
Медиальный надмыщелок плечевой кости|средний мыщелок
Головочка плечевой кости|головка мыщелка
Блок плечевой кости
Локтевой отросток
Венечный отросток локтевой кости
Прикрепление трёхглавой мышцы плеча
Головка лучевой кости
Прикрепление двуглавой мышцы плеча
Бугристость лучевой кости
Radius
Ulna
Головка локтевой кости
Шиловидный отросток локтевой кости
Шиловидный отросток лучевой кости
Кости запястья|запястные кости
Кости пясти|пястные кости
Проксимальные фаланги кисти|первые фаланги
Средние фаланги кисти|вторые фаланги
Дистальные фаланги кисти|терминальные, крайние фаланги`,
 52:`Трапециевидная мышца
Ость лопатки
Дельтовидная мышца
Infraspinatus muscle
Teres minor muscle
Teres major muscle
Трёхглавая мышца плеча|трицепс
Long head of triceps brachii|длинная головка трёхглавой мышцы
Lateral head of triceps brachii|наружная головка трёхглавой мышцы
Medial head of triceps brachii|внутренняя головка трёхглавой мышцы
Сухожильная часть трёхглавой мышцы плеча
Двуглавая мышца плеча|бицепс
Brachialis muscle
Круглый пронатор
Медиальный надмыщелок плечевой кости|внутренний мыщелок
Brachioradialis muscle
Локтевой сустав
Anconeus muscle
Ulna
Flexor carpi radialis|лучевой сгибатель запястья
Palmaris longus muscle
Локтевой сгибатель запястья
Локтевой разгибатель запястья`,
 24:`Frontalis muscle|лобная мышца
Procerus muscle|пирамидальная мышца носа
Круговая мышца глаза
Orbicularis oris muscle
Temporalis muscle
Levator labii superioris|верхняя квадратная мышца губы
Zygomaticus minor muscle|скуловая головка верхней квадратной мышцы губы
Zygomaticus major muscle|скуловая мышца
Жевательная мышца
Bucinator|щечная мышца
Depressor anguli oris|треугольная мышца
Mandible
Двубрюшная мышца
Hyoid bone
Хрящи гортани|кость гортани
Omohyoid muscle
Sternocleidomastoid muscle
Грудинная головка грудино-ключично-сосцевидной мышцы|внутренняя головка грудино-ключично-сосцевидной мышцы
Ключичная головка грудино-ключично-сосцевидной мышцы|наружная головка грудино-ключично-сосцевидной мышцы
Sternohyoid muscle
Scalenus medius muscle
Трапециевидная мышца
Clavicle
Акромион|акромиальный отросток
Дельтовидная мышца
Большой бугор плечевой кости
Двуглавая мышца плеча|бицепс
Coracobrachialis muscle|клювовидно плечевая мышца
Трёхглавая мышца плеча
Teres major muscle
Большая грудная мышца
Clavicular head of pectoralis major muscle|ключичная часть большой грудной мышцы
Sternocostal head of pectoralis major muscle|грудинная часть большой грудной мышцы
(Abdominal part of pectoralis major muscle)|брюшная часть большой грудной мышцы
Brachialis muscle
Latissimus dorsi muscle
Грудина
Serratus anterior muscle
Нижний край грудной клетки
Xiphoid process
Рёбра
Межрёберные мышцы
External abdominal oblique muscle|внешняя косая мышца живота
Апоневроз наружной косой мышцы живота|апоневроз внешней косой мышцы
Internal abdominal oblique muscle
Rectus abdominis muscle
Поперечные сухожильные перемычки прямой мышцы живота|поперечные сухожильные перегородки
Linea alba
Pyramidalis muscle
Подвздошный гребень
Inguinal ligament
Gluteus medius muscle
Tensor fasciae latae|натягиватель широкой фасции
Подвздошно-поясничная мышца
Pectineus muscle
Adductor longus
Sartorius muscle
Rectus femoris muscle
Fascia lata`,
 29:`Epicranial aponeurosis|эпикраниальный апоневроз
Occipitalis muscle|затылочная мышца
Sternocleidomastoid muscle
Scalenus medius muscle
Трапециевидная мышца
Сухожильная растяжка трапециевидной мышцы|сухожильная растяжка
Сухожильная часть трапециевидной мышцы
Сухожильная часть дельтовидной мышцы|сухожилие дельтовидной мышцы
Акромион|акромиальный отросток
Ость лопатки|гребень лопатки
Дельтовидная мышца
Трёхглавая мышца плеча
Teres minor muscle
Infraspinatus muscle
Teres major muscle
Медиальный край лопатки|позвоночный край лопатки
Rhomboid major muscle
Latissimus dorsi muscle
Serratus anterior muscle
Межрёберные мышцы
External abdominal oblique muscle|внешняя косая мышца живота
Латеральная часть мышцы, выпрямляющей позвоночник|крестцово-остистая мышца, наружная часть
Медиальная часть мышцы, выпрямляющей позвоночник|крестцово-остистая мышца, внутренняя часть
Longissimus thoracis muscle
Грудопоясничная фасция|грудо-поясничная фасция
Подвздошный гребень
Крестец
Coccyx
Gluteus medius muscle
Gluteus maximus muscle
Большой вертел бедренной кости
Tensor fasciae latae|натягиватель широкой фасции
Fascia lata`,
 74:`Gluteus medius muscle
Gluteus maximus muscle
Большой вертел бедренной кости
Tensor fasciae latae|тензор широкой фасции
Semitendinosus muscle
Long head of biceps femoris|длинная головка двуглавой мышцы бедра
Short head of biceps femoris|короткая головка двуглавой мышцы бедра
Rectus femoris muscle
Vastus lateralis muscle|широкая наружная мышца бедра
Надколенник|коленная чашечка
Iliotibial tract|подвздошно-большеберцовая связка
Икроножная мышца
Tibialis anterior muscle|наружная большеберцовая мышца
Soleus muscle
Fibularis longus muscle
Extensor digitorum longus
Calcaneal tendon|ахиллово сухожилие
Fibularis brevis muscle
Extensor hallucis longus
Латеральная лодыжка|наружная лодыжка
Fibularis tertius muscle|малоберцовая третичная мышца
Extensor digitorum brevis|короткая мышца разгибатель пальцев
Abductor digiti minimi of foot|мышца отводящая мизинец
Tendon of extensor digitorum longus`,
 75:`Sartorius muscle
Tensor fasciae latae|тензор широкой фасции
Rectus femoris muscle
Подвздошно-поясничная мышца
Pectineus muscle
Adductor longus
Gracilis muscle
Vastus medialis muscle|широкая внутренняя мышца бедра
Надколенник|коленная чашечка
Infrapatellar fat pad (diagram)|капсульный жир, тело Гоффа
Икроножная мышца
Медиальная поверхность большеберцовой кости|внутренняя поверхность большеберцовой кости
Tibialis anterior muscle|наружная большеберцовая мышца
Soleus muscle
Flexor digitorum longus
Медиальная лодыжка|внутренняя лодыжка
Сухожилие передней большеберцовой мышцы|сухожилие наружной большеберцовой мышцы
Abductor hallucis|мышца отводящая большой палец`
};
export const entries=id=>pages[id].split('\n').map(line=>line.split('|'));
export function forPage(groups,id,missing=[]){
 const index=new Map();for(const g of groups){index.set(g.name,g);index.set(g.base,g)}
 const mapped=entries(id).map(([key,alias])=>{
 const g=index.get(key);if(!g){missing.push(key);return}
 return {...g,alias};
 }).filter(Boolean);
 if(id==='leg')mapped.push(...groups.filter(g=>g.num).sort((a,b)=>a.num-b.num));
 return mapped;
}
