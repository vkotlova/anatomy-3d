const source = `
Femur|Бедренная кость
Fibula|Малоберцовая кость
Tibia|Большеберцовая кость
Patella|Надколенник
Hip bone|Тазовая кость
Sacrum|Крестец
Coccyx|Копчик
Calcaneus|Пяточная кость
Cuboid bone|Кубовидная кость
Intermediate cuneiform bone|Промежуточная клиновидная кость
Medial cuneiform bone|Медиальная клиновидная кость
Lateral cuneiform bone|Латеральная клиновидная кость
Navicular bone|Ладьевидная кость стопы
Talus|Таранная кость
Sesamoid bones of foot|Сесамовидные кости стопы
Humerus|Плечевая кость
Radius|Лучевая кость
Ulna|Локтевая кость
Scapula|Лопатка
Clavicle|Ключица
Capitate bone|Головчатая кость
Hamate bone|Крючковидная кость
Lunate bone|Полулунная кость
Pisiform bone|Гороховидная кость
Scaphoid bone|Ладьевидная кость кисти
Trapezium bone|Кость-трапеция
Trapezoid bone|Трапециевидная кость
Triquetrum bone|Трёхгранная кость
Frontal bone|Лобная кость
Parietal bone|Теменная кость
Occipital bone|Затылочная кость
Temporal bone|Височная кость
Sphenoid bone|Клиновидная кость
Ethmoid bone|Решётчатая кость
Zygomatic bone|Скуловая кость
Maxilla|Верхняя челюсть
Mandible|Нижняя челюсть
Nasal bone|Носовая кость
Palatine bone|Нёбная кость
Lacrimal bone|Слёзная кость
Vomer|Сошник
Inferior nasal concha bone|Нижняя носовая раковина
Hyoid bone|Подъязычная кость
Incus|Наковальня
Malleus|Молоточек
Stapes|Стремечко
Atlas (C1)|Атлант (C1)
Axis (C2)|Осевой позвонок (C2)
Body of sternum|Тело грудины
Manubrium of sternum|Рукоятка грудины
Xiphoid process|Мечевидный отросток
Cricoid cartilage|Перстневидный хрящ
Thyroid cartilage|Щитовидный хрящ
Arytenoid cartilage|Черпаловидный хрящ
Corniculate cartilage|Рожковидный хрящ
Nasal septal cartilage|Хрящ носовой перегородки
Major alar cartilage|Большой крыльный хрящ
Lateral process of nasal septal cartilage|Латеральный отросток хряща перегородки носа
Sinus of frontal bone|Лобная пазуха
Sinus of sphenoid bone|Клиновидная пазуха
Anterior cells of ethmoid bone|Передние ячейки решётчатой кости
Middle cells of ethmoid bone|Средние ячейки решётчатой кости
Posterior cells of ethmoid bone|Задние ячейки решётчатой кости
Acromial part of deltoid muscle|Дельтовидная мышца — акромиальная часть
Clavicular part of deltoid muscle|Дельтовидная мышца — ключичная часть
Scapular spinal part of deltoid muscle|Дельтовидная мышца — остистая часть
Long head of biceps brachii|Двуглавая мышца плеча — длинная головка
Short head of biceps brachii|Двуглавая мышца плеча — короткая головка
Long head of triceps brachii|Трёхглавая мышца плеча — длинная головка
Lateral head of triceps brachii|Трёхглавая мышца плеча — латеральная головка
Medial head of triceps brachii|Трёхглавая мышца плеча — медиальная головка
Brachialis muscle|Плечевая мышца
Brachioradialis muscle|Плечелучевая мышца
Coracobrachialis muscle|Клювовидно-плечевая мышца
Anconeus muscle|Локтевая мышца
Supinator|Супинатор
Superficial head of pronator teres|Круглый пронатор — поверхностная головка
Deep head of pronator teres|Круглый пронатор — глубокая головка
Pronator quadratus|Квадратный пронатор
Flexor carpi radialis|Лучевой сгибатель запястья
Palmaris longus muscle|Длинная ладонная мышца
Humeral head of flexor carpi ulnaris|Локтевой сгибатель запястья — плечевая головка
Ulnar head of flexor carpi ulnaris|Локтевой сгибатель запястья — локтевая головка
Humeral head of extensor carpi ulnaris|Локтевой разгибатель запястья — плечевая головка
Ulnar head of extensor carpi ulnaris|Локтевой разгибатель запястья — локтевая головка
Extensor carpi radialis longus|Длинный лучевой разгибатель запястья
Extensor carpi radialis brevis|Короткий лучевой разгибатель запястья
Extensor digitorum|Разгибатель пальцев кисти
Extensor digiti minimi|Разгибатель мизинца
Extensor indicis|Разгибатель указательного пальца
Extensor pollicis longus|Длинный разгибатель большого пальца кисти
Extensor pollicis brevis|Короткий разгибатель большого пальца кисти
Flexor pollicis longus|Длинный сгибатель большого пальца кисти
Flexor digitorum profundus|Глубокий сгибатель пальцев кисти
Humero-ulnar head of flexor digitorum superficialis|Поверхностный сгибатель пальцев — плече-локтевая головка
Radial head of flexor digitorum superficialis|Поверхностный сгибатель пальцев — лучевая головка
Abductor pollicis longus|Длинная мышца, отводящая большой палец кисти
Abductor pollicis brevis|Короткая мышца, отводящая большой палец кисти
Deep head of flexor pollicis brevis|Короткий сгибатель большого пальца кисти — глубокая головка
Superficial head of flexor pollicis brevis|Короткий сгибатель большого пальца кисти — поверхностная головка
Oblique head of adductor pollicis|Приводящая большой палец кисти мышца — косая головка
Transverse head of adductor pollicis|Приводящая большой палец кисти мышца — поперечная головка
Opponens pollicis muscle|Мышца, противопоставляющая большой палец кисти
Abductor digiti minimi of hand|Мышца, отводящая мизинец кисти
Flexor digiti minimi of hand|Сгибатель мизинца кисти
Opponens digiti minimi muscle of hand|Мышца, противопоставляющая мизинец кисти
Lumbrical muscles of hand|Червеобразные мышцы кисти
Palmar interossei muscles|Ладонные межкостные мышцы
Dorsal interossei muscles of hand|Тыльные межкостные мышцы кисти
Descending part of trapezius muscle|Трапециевидная мышца — нисходящая часть
Transverse part of trapezius muscle|Трапециевидная мышца — поперечная часть
Ascending part of trapezius muscle|Трапециевидная мышца — восходящая часть
Latissimus dorsi muscle|Широчайшая мышца спины
Teres major muscle|Большая круглая мышца
Teres minor muscle|Малая круглая мышца
Infraspinatus muscle|Подостная мышца
Supraspinatus muscle|Надостная мышца
Subscapularis muscle|Подлопаточная мышца
Levator scapulae|Мышца, поднимающая лопатку
Rhomboid major muscle|Большая ромбовидная мышца
Rhomboid minor muscle|Малая ромбовидная мышца
Pectoralis minor muscle|Малая грудная мышца
Clavicular head of pectoralis major muscle|Большая грудная мышца — ключичная часть
Sternocostal head of pectoralis major muscle|Большая грудная мышца — грудино-рёберная часть
(Abdominal part of pectoralis major muscle)|Большая грудная мышца — брюшная часть
Subclavius muscle|Подключичная мышца
Serratus anterior muscle|Передняя зубчатая мышца
Serratus posterior inferior muscle|Нижняя задняя зубчатая мышца
Serratus posterior superior muscle|Верхняя задняя зубчатая мышца
External abdominal oblique muscle|Наружная косая мышца живота
Internal abdominal oblique muscle|Внутренняя косая мышца живота
Rectus abdominis muscle|Прямая мышца живота
Transversus abdominis muscle|Поперечная мышца живота
Pyramidalis muscle|Пирамидальная мышца
Quadratus lumborum muscle|Квадратная мышца поясницы
Diaphragm|Диафрагма
External intercostal muscles|Наружные межрёберные мышцы
Internal intercostal muscles|Внутренние межрёберные мышцы
Innermost intercostal muscles|Самые внутренние межрёберные мышцы
Transversus thoracis muscle|Поперечная мышца груди
Linea alba|Белая линия живота
Iliocostalis colli muscle|Подвздошно-рёберная мышца шеи
Iliocostalis thoracis muscle|Подвздошно-рёберная мышца груди
Iliocostalis lumborum muscle|Подвздошно-рёберная мышца поясницы
Longissimus thoracis muscle|Длиннейшая мышца груди
Longissimus colli muscle|Длиннейшая мышца шеи
Longissimus capitis muscle|Длиннейшая мышца головы
Spinalis capitis muscle|Остистая мышца головы
Spinalis colli muscle|Остистая мышца шеи
Spinalis thoracis muscle|Остистая мышца груди
Multifidus colli muscle|Многораздельные мышцы шеи
Multifidus thoracis muscle|Многораздельные мышцы груди
Multifidus lumborum muscle|Многораздельные мышцы поясницы
Semispinalis colli muscle|Полуостистая мышца шеи
Semispinalis thoracis muscle|Полуостистая мышца груди
Rotatores|Мышцы-вращатели
Interspinales colli muscles|Межостистые мышцы шеи
Interspinales thoracis muscles|Межостистые мышцы груди
Interspinales lumborum muscles|Межостистые мышцы поясницы
Levatores breves costarum|Короткие мышцы, поднимающие рёбра
Levatores longi costarum|Длинные мышцы, поднимающие рёбра
Gluteus maximus muscle|Большая ягодичная мышца
Gluteus medius muscle|Средняя ягодичная мышца
Gluteus minimus muscle|Малая ягодичная мышца
Tensor fasciae latae|Напрягатель широкой фасции бедра
Iliotibial tract|Подвздошно-большеберцовый тракт
Rectus femoris muscle|Прямая мышца бедра
Vastus lateralis muscle|Латеральная широкая мышца бедра
Vastus medialis muscle|Медиальная широкая мышца бедра
Vastus intermedius muscle|Промежуточная широкая мышца бедра
Long head of biceps femoris|Двуглавая мышца бедра — длинная головка
Short head of biceps femoris|Двуглавая мышца бедра — короткая головка
Semitendinosus muscle|Полусухожильная мышца
Semimembranosus muscle|Полуперепончатая мышца
Sartorius muscle|Портняжная мышца
Gracilis muscle|Тонкая мышца
Adductor longus|Длинная приводящая мышца
Adductor brevis|Короткая приводящая мышца
Adductor magnus|Большая приводящая мышца
(Adductor minimus)|Малая приводящая мышца
Pectineus muscle|Гребенчатая мышца
Psoas major|Большая поясничная мышца
Iliacus muscle|Подвздошная мышца
Piriformis muscle|Грушевидная мышца
Obturator externus|Наружная запирательная мышца
Obturator internus|Внутренняя запирательная мышца
Superior gemellus muscle|Верхняя близнецовая мышца
Inferior gemellus muscle|Нижняя близнецовая мышца
Quadratus femoris muscle|Квадратная мышца бедра
Medial head of gastrocnemius|Икроножная мышца — медиальная головка
Lateral head of gastrocnemius|Икроножная мышца — латеральная головка
Soleus muscle|Камбаловидная мышца
Plantaris muscle|Подошвенная мышца
Popliteus muscle|Подколенная мышца
Tibialis anterior muscle|Передняя большеберцовая мышца
Tibialis posterior muscle|Задняя большеберцовая мышца
Fibularis longus muscle|Длинная малоберцовая мышца
Fibularis brevis muscle|Короткая малоберцовая мышца
Fibularis tertius muscle|Третья малоберцовая мышца
Extensor digitorum longus|Длинный разгибатель пальцев стопы
Extensor digitorum brevis|Короткий разгибатель пальцев стопы
Extensor hallucis longus|Длинный разгибатель большого пальца стопы
Extensor hallucis brevis|Короткий разгибатель большого пальца стопы
Flexor digitorum longus|Длинный сгибатель пальцев стопы
Flexor digitorum brevis|Короткий сгибатель пальцев стопы
Flexor hallucis longus|Длинный сгибатель большого пальца стопы
Lateral head of flexor hallucis brevis|Короткий сгибатель большого пальца стопы — латеральная головка
Medial head of flexor hallucis brevis|Короткий сгибатель большого пальца стопы — медиальная головка
Calcaneal tendon|Ахиллово (пяточное) сухожилие
Abductor hallucis|Мышца, отводящая большой палец стопы
Abductor digiti minimi of foot|Мышца, отводящая мизинец стопы
Flexor digiti minimi of foot|Сгибатель мизинца стопы
Opponens digiti minimi muscle of foot|Мышца, противопоставляющая мизинец стопы
Oblique head of adductor hallucis|Приводящая мышца большого пальца стопы — косая головка
Transverse head of adductor hallucis|Приводящая мышца большого пальца стопы — поперечная головка
Dorsal interossei muscles of foot|Тыльные межкостные мышцы стопы
Plantar interossei muscles|Подошвенные межкостные мышцы
Lumbrical muscles of foot|Червеобразные мышцы стопы
Quadratus plantae muscle|Квадратная мышца подошвы
Sternocleidomastoid muscle|Грудино-ключично-сосцевидная мышца
Platysma|Подкожная мышца шеи
Scalenus anterior muscle|Передняя лестничная мышца
Scalenus medius muscle|Средняя лестничная мышца
Scalenus posterior muscle|Задняя лестничная мышца
Splenius capitis muscle|Ременная мышца головы
Splenius colli muscle|Ременная мышца шеи
Longus capitis muscle|Длинная мышца головы
Longus colli muscle|Длинная мышца шеи
Omohyoid muscle|Лопаточно-подъязычная мышца
Sternohyoid muscle|Грудино-подъязычная мышца
Sternothyroid muscle|Грудино-щитовидная мышца
Thyrohyoid muscle|Щитоподъязычная мышца
Anterior belly of digastric muscle|Двубрюшная мышца — переднее брюшко
Posterior belly of digastric muscle|Двубрюшная мышца — заднее брюшко
Mylohyoid muscle|Челюстно-подъязычная мышца
Geniohyoid muscle|Подбородочно-подъязычная мышца
Stylohyoid muscle|Шилоподъязычная мышца
Frontalis muscle|Лобная мышца
Occipitalis muscle|Затылочная мышца
Epicranial aponeurosis|Сухожильный шлем
Temporalis muscle|Височная мышца
Temporoparietalis muscle|Височно-теменная мышца
Procerus muscle|Мышца гордецов
Nasalis muscle|Носовая мышца
Corrugator supercilii|Мышца, сморщивающая бровь
Palpebral part of orbicularis oculi|Круговая мышца глаза — вековая часть
Orbital part of orbicularis oculi|Круговая мышца глаза — глазничная часть
Orbicularis oris muscle|Круговая мышца рта
Zygomaticus major muscle|Большая скуловая мышца
Zygomaticus minor muscle|Малая скуловая мышца
Levator labii superioris|Мышца, поднимающая верхнюю губу
Levator nasolabialis|Мышца, поднимающая верхнюю губу и крыло носа
Levator anguli oris|Мышца, поднимающая угол рта
Depressor anguli oris|Мышца, опускающая угол рта
Depressor labii inferioris|Мышца, опускающая нижнюю губу
Depressor septi nasi|Мышца, опускающая перегородку носа
Mentalis muscle|Подбородочная мышца
Risorius muscle|Мышца смеха
Bucinator|Щёчная мышца
Superficial part of masseter|Жевательная мышца — поверхностная часть
Deep part of masseter|Жевательная мышца — глубокая часть
Medial pterygoid muscle|Медиальная крыловидная мышца
Superior head of lateral pterygoid muscle|Латеральная крыловидная мышца — верхняя головка
Inferior head of lateral pterygoid muscle|Латеральная крыловидная мышца — нижняя головка
Rectus anterior capitis muscle|Передняя прямая мышца головы
Rectus lateralis capitis muscle|Латеральная прямая мышца головы
Rectus posterior major capitis muscle|Большая задняя прямая мышца головы
Rectus posterior minor capitis muscle|Малая задняя прямая мышца головы
Obliquus inferior capitis muscle|Нижняя косая мышца головы
Obliquus superior capitis muscle|Верхняя косая мышца головы
Genioglossus muscle|Подбородочно-язычная мышца
Hyoglossus muscle|Подъязычно-язычная мышца
Superior rectus muscle|Верхняя прямая мышца глаза
Inferior rectus muscle|Нижняя прямая мышца глаза
Medial rectus muscle|Медиальная прямая мышца глаза
Lateral rectus muscle|Латеральная прямая мышца глаза
Superior oblique muscle|Верхняя косая мышца глаза
Inferior oblique muscle|Нижняя косая мышца глаза
Levator palpebrae superioris|Мышца, поднимающая верхнее веко
Coccygeus muscle|Копчиковая мышца
Iliococcygeus muscle|Подвздошно-копчиковая мышца
Pubococcygeus muscle|Лобково-копчиковая мышца
Pubo-analis muscle|Лобково-анальная мышца
External anal sphincter|Наружный сфинктер заднего прохода
`;
export const names = Object.fromEntries(source.trim().split('\n').map(l=>l.split('|')));
const nums={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12};
export function ruName(n){
 n=n.replace(/\.[lr]$/,''); if(names[n])return names[n];
 let m=n.match(/^(\w+) (metacarpal|metatarsal) bone$/i);if(m)return (nums[m[1].toLowerCase()]||'')+'-я '+ (m[2]=='metacarpal'?'пястная':'плюсневая')+' кость';
 m=n.match(/^(Distal|Middle|Proximal) phalanx of (\w+) finger of (hand|foot)$/);if(m)return ({Distal:'Дистальная',Middle:'Средняя',Proximal:'Проксимальная'}[m[1]])+' фаланга '+nums[m[2]]+'-го пальца '+(m[3]=='hand'?'кисти':'стопы');
 m=n.match(/^(\w+) rib$/i);if(m)return nums[m[1].toLowerCase()]+'-е ребро';
 m=n.match(/^Costal cartilage of (\w+) rib$/);if(m)return 'Хрящ '+nums[m[1]]+'-го ребра';
 m=n.match(/^Vertebra ([CTL])(\d+)$/);if(m)return ({C:'Шейный',T:'Грудной',L:'Поясничный'}[m[1]])+' позвонок '+m[1]+m[2];
 m=n.match(/^(Upper|Lower) (.*)$/);if(m&&/canine|incisor|molar|premolar/.test(m[2]))return (m[1]=='Upper'?'Верхний ':'Нижний ')+({'canine':'клык','medial incisor':'медиальный резец','lateral incisor':'латеральный резец','first molar tooth':'первый моляр','first premolar':'первый премоляр','second molar tooth':'второй моляр','second premolar':'второй премоляр'}[m[2]]||m[2]);
 return n;
}
export const landmarks = [
['Крестец','Sacrum','Кость в задней части таза.'],
['Крестцово-подвздошный сустав','Sacrum|Hip bone','Соединяет крестец с подвздошной костью.'],
['Верхняя ветвь лобковой кости','Hip bone','Верхняя граница запирательного отверстия.'],
['Симфизиальная поверхность лобковой кости','Hip bone','Медиальная поверхность для лобкового симфиза.'],
['Нижняя ветвь лобковой кости','Hip bone','Нижняя часть лобковой кости.'],
['Ветвь седалищной кости','Hip bone','Участвует в образовании нижнего края запирательного отверстия.'],
['Седалищный бугор','Hip bone','Массивный выступ в нижней части таза.'],
['Тело седалищной кости','Hip bone','Входит в задненижнюю часть вертлужной впадины.'],
['Медиальный надмыщелок бедренной кости','Femur','Выступ на внутренней стороне дистального конца бедра.'],
['Медиальный мыщелок большеберцовой кости','Tibia','Внутренняя часть верхнего конца большеберцовой кости.'],
['Бугристость большеберцовой кости','Tibia','Выступ на передней поверхности ниже коленного сустава.'],
['Тело большеберцовой кости','Tibia','Длинная средняя часть кости голени.'],
['Медиальная лодыжка','Tibia','Внутренний выступ нижнего конца большеберцовой кости.'],
['Фаланги пальцев стопы','phalanx of .* foot','Кости пальцев стопы.'],
['Кости плюсны','metatarsal bone','Пять длинных костей средней части стопы.'],
['Кости предплюсны','Calcaneus|Talus|Cuboid bone|Navicular bone|cuneiform bone','Семь костей, образующих задний и средний отделы стопы.'],
['Латеральная лодыжка','Fibula','Наружный выступ нижнего конца малоберцовой кости.'],
['Малоберцовая кость','Fibula','Тонкая латеральная кость голени.'],
['Передний край большеберцовой кости','Tibia','Острый край на передней поверхности голени.'],
['Головка малоберцовой кости','Fibula','Верхний расширенный конец малоберцовой кости.'],
['Латеральный мыщелок большеберцовой кости','Tibia','Наружная часть верхнего конца большеберцовой кости.'],
['Латеральный надмыщелок бедренной кости','Femur','Выступ на наружной стороне дистального конца бедра.'],
['Надколенник','Patella','Кость спереди коленного сустава.'],
['Бедренная кость','Femur','Длинная кость бедра.'],
['Большой вертел бедренной кости','Femur','Крупный латеральный выступ у верхнего конца бедра.'],
['Шейка бедренной кости','Femur','Соединяет головку бедренной кости с её телом.'],
['Головка бедренной кости','Femur','Округлая суставная поверхность в тазобедренном суставе.'],
['Крыло подвздошной кости','Hip bone','Широкая верхняя часть подвздошной кости.'],
['Подвздошный гребень','Hip bone','Верхний край крыла подвздошной кости.']
];
export const armLandmarks=[
['Акромион','Scapula','Латеральный отросток лопатки.'],
['Клювовидный отросток','Scapula','Выступ лопатки, направленный вперёд.'],
['Ость лопатки','Scapula','Костный гребень на задней поверхности лопатки.'],
['Большой бугор плечевой кости','Humerus','Латеральный выступ проксимального конца.'],
['Малый бугор плечевой кости','Humerus','Передний выступ проксимального конца.'],
['Медиальный надмыщелок плечевой кости','Humerus','Внутренний выступ у локтя.'],
['Латеральный надмыщелок плечевой кости','Humerus','Наружный выступ у локтя.'],
['Блок плечевой кости','Humerus','Суставная поверхность для локтевой кости.'],
['Головка лучевой кости','Radius','Верхний дисковидный конец лучевой кости.'],
['Локтевой отросток','Ulna','Задний костный выступ локтя.'],
['Венечный отросток локтевой кости','Ulna','Передний выступ верхнего конца локтевой кости.'],
['Шиловидный отросток лучевой кости','Radius','Дистальный выступ со стороны большого пальца.'],
['Шиловидный отросток локтевой кости','Ulna','Дистальный выступ со стороны мизинца.'],
['Кости запястья','Scaphoid bone|Lunate bone|Triquetrum bone|Pisiform bone|Trapezium bone|Trapezoid bone|Capitate bone|Hamate bone','Восемь небольших костей запястья.'],
['Кости пясти','metacarpal bone','Пять костей ладони.'],
['Фаланги пальцев кисти','phalanx of .* hand','Кости пальцев кисти.']
];
