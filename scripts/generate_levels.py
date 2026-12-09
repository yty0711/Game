import json
from pathlib import Path

places = ["旺角一間通宵茶記", "西營盤的舊鐘錶舖", "尖沙咀海旁的攝影棚", "深水埗一幢唐樓", "銅鑼灣的共享工作室", "大埔林村旁的茶園", "荃灣一間迷你倉", "北角的私人診所", "佐敦的唱片店", "沙田一座住宅大廈"]
objects = ["祖傳金錶", "未寄出的信", "攝影機記憶卡", "一枚藍寶石戒指", "失蹤的門匙", "一張舊船票", "會議室的錄音筆", "紅色雨傘", "保險箱密碼紙", "一盒未開封的藥"]
suspects = ["阿朗", "May", "細榮", "阿詩", "Ken哥", "Jojo", "阿澄", "肥仔成", "Suki", "偉仔"]
clues = [
    ("急忙", "真正的目擊者通常會先交代事實，刻意強調『急忙』是在替自己的時間線加戲。"),
    ("剛好", "『剛好』把人物放在關鍵位置，太過方便，反而像事先安排好的藉口。"),
    ("從來沒有", "絕對式的否認往往暴露記憶被刻意修剪；他其實知道那件物品的存在。"),
    ("完全不記得", "一個與案件有關的人不太可能完全失去記憶，這句話是在逃避細節。"),
    ("一定是", "未經查證就斷言嫌疑人，代表說話者早已知道內情，甚至可能參與其中。"),
    ("不小心", "把關鍵動作說成意外，是常見的卸責說法；現場痕跡顯示那是有目的的。"),
    ("最後一個", "知道誰是『最後一個』接觸物件，表示他一直在追蹤案發前的動線。"),
    ("沒有人會信", "這句話不是證據，而是試圖令調查者放棄追問的心理壓力。"),
    ("秘密", "主動提到秘密，說明他掌握的資訊超過普通證人的範圍。"),
    ("其實", "突然轉折透露前面的版本不完整，後半句才是他不小心說出的真相。"),
]

clue_sentences = {
    "急忙": "佢話自己急忙離開，連找續杯水都冇時間。",
    "剛好": "佢強調自己剛好在閉路電視盲點附近經過。",
    "從來沒有": "佢話自己從來沒有見過嗰個紙袋。",
    "完全不記得": "佢話自己完全不記得最後一次碰過展示櫃。",
    "一定是": "佢一開口就話一定是前員工做嘅。",
    "不小心": "佢話自己不小心碰跌了文件，但否認打開過抽屜。",
    "最後一個": "佢話自己唔係最後一個離開現場的人。",
    "沒有人會信": "佢壓低聲線話，就算講出真相都沒有人會信。",
    "秘密": "佢突然提到一個只有內行人才知的秘密。",
    "其實": "佢先話冇見過失物，停一停又補充其實只係摸過一下。",
}

templates = [
    ("夜班茶記的空碟", "凌晨的{place}發現{object}不見了。{suspect}話自己只是坐在角落飲茶。{clue_sentence}可是收銀機旁的錄影顯示，佢曾經行到櫃檯後面，而且離開時手上多了一個紙袋。", "紙袋底部有失物留下的凹痕，證明佢把物件帶走後再折返扮無事。"),
    ("停擺的分針", "{place}的老闆報案，話{object}在打烊前消失。{suspect}聲稱自己只係整理展示櫃。{clue_sentence}偵探留意到後門門簾有新鮮的油漬，而佢的袖口亦沾上一點同樣的黑油。", "後門並非真正入口，油漬來自展示櫃的暗鎖；只有打開暗鎖的人才會沾到。"),
    ("霧中的快門", "在{place}，攝影師發現{object}被人換走。{suspect}話自己只係幫手收拾器材。{clue_sentence}當大家翻看相機備份，卻發現一張照片的時間被人手動改過。", "時間戳被改動，是為了製造不在場證明；只有負責收拾器材的{suspect}有機會接觸相機。"),
    ("唐樓的反鎖門", "{place}一戶人家遇上失竊，{object}連同備用鎖匙一齊消失。{suspect}對警察話自己只在客廳等人。{clue_sentence}可是睡房門由內反鎖，門邊地毯卻有一小片濕泥。", "濕泥印來自窗台，不是大門；{suspect}利用窗外棚架進入，再用備用鎖匙製造密室假象。"),
    ("會議後的空白錄音", "{place}的錄音筆少了一段關鍵對話。{suspect}聲稱自己只係幫忙收拾會議室。{clue_sentence}偵探按下播放鍵，發現空白前有短短一下金屬碰撞聲。", "金屬聲是錄音筆被放回磁吸座的聲音；刪除者熟悉設備，並刻意留下空白段落。"),
]

def make_level(i):
    template_title, template_story, template_ending = templates[i % len(templates)]
    place, obj, suspect = places[i % len(places)], objects[(i * 3) % len(objects)], suspects[(i * 7) % len(suspects)]
    clue, reason = clues[(i * 5) % len(clues)]
    title = f"{template_title}：{place.split('的')[0]}疑雲 {i+1:03d}"
    story = template_story.format(place=place, object=obj, suspect=suspect, clue_sentence=clue_sentences[clue]) + " " + template_ending.format(suspect=suspect)
    return {
        "id": i + 1,
        "title": title,
        "chapter": f"第 {((i)//25)+1} 冊 · {['失物篇','夜行篇','謊言篇','密室篇'][i % 4]}",
        "difficulty": ["新手", "入門", "進階", "高手"][i % 4],
        "story": story,
        "clues": [clue],
        "explanation": reason + " " + template_ending.format(suspect=suspect),
        "conclusion": f"真相：{suspect}利用熟悉現場的優勢，先製造看似合理的說法，再把真正的動線藏在小細節裡。",
        "hint": f"留意{suspect}形容自己行蹤時，哪一個詞太用力。",
    }

TOTAL_LEVELS = 1000
levels = [make_level(i) for i in range(TOTAL_LEVELS)]
out = Path(__file__).resolve().parents[1] / "client" / "public" / "levels.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(levels, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Generated {len(levels)} levels at {out}")
