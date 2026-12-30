// 網站內容都在這裡：醫師、班表、休診日、服務、看診單選項、文章
// hours 是上午診與下午診的開始、結束整點；schedule 依序為 週日到週六，null 代表休診；holidays 的鍵是 年-月-日
const DATA = {
  "doctors": [
    {
      "name": "林予安",
      "role": "家庭醫學科醫師",
      "focus": [
        "三高追蹤",
        "健檢報告",
        "用藥整理"
      ],
      "bio": "主要看高血壓、糖尿病和高血脂的長期追蹤，也幫忙看健檢報告。第一次來請帶藥袋和最近的抽血報告。",
      "education": "晴川醫學大學醫學系畢業",
      "experience": [
        "禾安綜合醫院家醫科 總醫師",
        "青田社區醫院家醫科 主治醫師"
      ],
      "id": "lin",
      "member": "示範家庭醫學學會 會員"
    },
    {
      "name": "陳以恆",
      "role": "家庭醫學科醫師",
      "focus": [
        "一般疾病",
        "疫苗",
        "出國前諮詢"
      ],
      "bio": "感冒、腸胃不舒服，或是要打疫苗、出國前想問的事，都可以掛陳醫師。週六下午固定由陳醫師看診。",
      "education": "禾原醫學大學醫學系畢業",
      "experience": [
        "晴川醫院家醫科 住院醫師",
        "禾安綜合醫院家醫科 主治醫師"
      ],
      "id": "chen",
      "member": "示範預防醫學學會 會員"
    }
  ],
  "services": [
    {
      "id": "general",
      "title": "一般門診",
      "description": "感冒、咳嗽、拉肚子、頭痛，或是不知道該看哪一科，都先掛這個。需要看專科時，醫師會幫你轉診。",
      "prepare": "記一下什麼時候開始不舒服，還有吃過什麼藥"
    },
    {
      "id": "chronic",
      "title": "慢性病追蹤",
      "description": "高血壓、糖尿病、高血脂的定期回診，看數字、調藥、安排抽血。",
      "prepare": "藥袋、最近的檢驗報告、在家量的血壓或血糖紀錄"
    },
    {
      "id": "prevention",
      "title": "健檢與報告說明",
      "description": "報告有紅字看不懂，可以拿來問。還沒做健檢的，也可以先問需要做哪些項目。",
      "prepare": "以前的健檢報告，還有家人得過什麼病"
    },
    {
      "id": "vaccination",
      "title": "疫苗諮詢",
      "description": "流感、肺炎鏈球菌、帶狀疱疹，或出國前要打的疫苗。不記得以前打過什麼也沒關係。",
      "prepare": "有接種紀錄就帶來，對什麼過敏要先說"
    },
    {
      "id": "lifestyle",
      "title": "體重與睡眠",
      "description": "想減重、睡不好，或壓力大到影響作息，可以約這個時段慢慢談。",
      "prepare": "記三天吃了什麼、有沒有運動、幾點睡"
    },
    {
      "id": "integrated",
      "title": "多科用藥整理",
      "description": "同時看好幾科、藥很多的長輩，把藥全部帶來，醫師會看有沒有重複或互相影響。",
      "prepare": "所有藥袋，還有各醫院的病歷摘要"
    }
  ],
  "articles": [
    {
      "slug": "small-habits-heart-health",
      "category": "預防保健",
      "topic": "bp",
      "title": "心血管健康看哪八項",
      "excerpt": "美國心臟協會列出八項心血管健康指標，其中四項是每天都能調整的生活習慣。",
      "body": [
        "美國心臟協會 2022 年用八項指標評估心血管健康：飲食、身體活動、尼古丁暴露、睡眠、身體質量指數、血脂、血糖與血壓。[1]前四項是生活習慣，可以從這裡著手。",
        "世界衛生組織建議，成人每週做 150 到 300 分鐘中等強度活動，或 75 到 150 分鐘高強度活動，並規律做肌力訓練、減少久坐。如果目前很少動，也不必一次到位，因為有動就比沒動好。[2]",
        "睡眠方面，專家共識建議 18 到 60 歲成人平均每晚睡 7 小時以上。[3]",
        "如果有慢性疾病、正在服藥，或不確定哪種運動適合自己，請先和醫師討論。"
      ],
      "refs": [
        {
          "text": "Lloyd-Jones DM, et al. Life’s Essential 8: Updating and Enhancing the American Heart Association’s Construct of Cardiovascular Health. Circulation. 2022;146(5):e18–e43.",
          "url": "https://doi.org/10.1161/CIR.0000000000001078"
        },
        {
          "text": "Bull FC, et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54(24):1451–1462.",
          "url": "https://doi.org/10.1136/bjsports-2020-102955"
        },
        {
          "text": "Watson NF, et al. Recommended Amount of Sleep for a Healthy Adult: A Joint Consensus Statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep. 2015;38(6):843–844.",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/"
        }
      ],
      "date": "2026.12.30"
    },
    {
      "slug": "understanding-blood-pressure",
      "category": "慢性病管理",
      "topic": "bp",
      "title": "在家怎麼量血壓",
      "excerpt": "用「722」在家量血壓，連續七天的紀錄能幫醫師了解你的狀況。",
      "body": [
        "國民健康署建議 18 歲以上民眾，每年至少在家用「722」原則量一次血壓：連續 7 天，早上起床後和晚上睡覺前各量一次（2），每次量兩遍取平均（2）。[1]",
        "量之前半小時，避免抽菸、飲食、洗澡、運動、喝酒、咖啡或茶，也不要憋尿，並先靜坐休息五分鐘。量的時候坐有靠背的椅子，壓脈帶中心約與心臟同高，雙腳平放，不說話也不移動。第一次要左右手各量一次，之後以血壓較高的那隻手為準。[1]",
        "台灣 2022 年高血壓指引以依 722 量測的居家血壓為依據，把高血壓定義為 130/80 mmHg 以上。[2]是否為高血壓、需不需要用藥，仍要由醫師判斷。",
        "如果血壓持續偏高、波動明顯，或伴隨頭暈、胸悶、呼吸喘、視力模糊，請儘速就醫。已經在吃血壓藥的人，不要因為血壓暫時下降就自行停藥。[3]"
      ],
      "refs": [
        {
          "text": "衛生福利部國民健康署。居家「722」量血壓 相揪親友保健康。2025-02-25。",
          "url": "https://www.mohw.gov.tw/cp-16-81625-1.html"
        },
        {
          "text": "Wang TD, et al. 2022 Guidelines of the Taiwan Society of Cardiology and the Taiwan Hypertension Society for the Management of Hypertension. Acta Cardiol Sin. 2022;38(3):225–325.",
          "url": "https://pubmed.ncbi.nlm.nih.gov/35673334/"
        },
        {
          "text": "衛生福利部國民健康署。國健署教你「722」與「3C」血壓管理密碼 輕鬆護心過一夏。2026-07-22。",
          "url": "https://www.mohw.gov.tw/cp-16-87239-1.html"
        }
      ],
      "date": "2026.12.30"
    },
    {
      "slug": "sleep-and-wellbeing",
      "category": "生活健康",
      "topic": "sleep",
      "title": "睡不好，哪些方法有用",
      "excerpt": "睡多久才夠、哪些習慣有研究支持，以及什麼時候該找醫師。",
      "body": [
        "美國睡眠醫學會與睡眠研究學會的共識，建議 18 到 60 歲成人規律睡滿每晚 7 小時以上。經常睡不到 7 小時，和體重增加、糖尿病、高血壓、心臟病、中風及憂鬱有關。每個人需要的睡眠量仍有差異。[1]",
        "常見的睡眠建議包括規律運動、固定作息、減少噪音，以及避免咖啡因、尼古丁和酒精。一篇回顧研究指出，這些習慣大致和睡眠有關，但單獨改變某一項能帶來多少改善，在一般人身上還缺乏直接驗證。[2]可以試試看，沒有改善再和醫師討論。",
        "如果長期失眠，歐洲 2023 年失眠指引建議，成人慢性失眠的首選治療是失眠認知行為治療，效果不足時再考慮藥物。[3]",
        "如果經常大聲打鼾、睡覺時呼吸會停頓或喘氣驚醒，或白天很想睡，可能是睡眠呼吸中止症的症狀，[4]建議就醫評估。"
      ],
      "refs": [
        {
          "text": "Watson NF, et al. Recommended Amount of Sleep for a Healthy Adult: A Joint Consensus Statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep. 2015;38(6):843–844.",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/"
        },
        {
          "text": "Irish LA, et al. The role of sleep hygiene in promoting public health: A review of empirical evidence. Sleep Med Rev. 2015;22:23–36.",
          "url": "https://doi.org/10.1016/j.smrv.2014.10.001"
        },
        {
          "text": "Riemann D, et al. The European Insomnia Guideline: An update on the diagnosis and treatment of insomnia 2023. J Sleep Res. 2023;32(6):e14035.",
          "url": "https://doi.org/10.1111/jsr.14035"
        },
        {
          "text": "National Heart, Lung, and Blood Institute (NIH). Sleep Apnea: Symptoms.",
          "url": "https://www.nhlbi.nih.gov/health/sleep-apnea/symptoms"
        }
      ],
      "date": "2026.12.30"
    },
    {
      "slug": "preventive-checkups",
      "category": "預防保健",
      "topic": "report",
      "title": "健檢要做哪些項目",
      "excerpt": "30 歲以上有公費健檢。想自費加做，可以先問過醫師。",
      "body": [
        "國民健康署的成人預防保健服務，提供 30 到 39 歲每 5 年一次、40 到 64 歲每 3 年一次、65 歲以上每年一次的檢查，內容針對血壓、血糖、血脂、腎功能、肝功能與身體質量指數。[1]最新資格與項目請以國民健康署公告為準。",
        "一份 2019 年的系統性回顧整理 17 項試驗，發現對沒有特別篩選過風險的成人做一般健檢，對總死亡率幾乎沒有影響。作者也提醒，篩檢會帶來更多後續檢查與治療，可能有益，也可能有害。[2]",
        "想加做項目，可以先問醫師這項是要查什麼、結果異常的話接下來怎麼辦。看診前把過去病史和家族病史整理好，討論起來比較快。"
      ],
      "refs": [
        {
          "text": "衛生福利部國民健康署。成人預防保健服務下修至30歲 逾30萬青年受惠。2025-12-18。",
          "url": "https://www.mohw.gov.tw/cp-16-84856-1.html"
        },
        {
          "text": "Krogsbøll LT, Jørgensen KJ, Gøtzsche PC. General health checks in adults for reducing morbidity and mortality from disease. Cochrane Database Syst Rev. 2019;1:CD009009.",
          "url": "https://doi.org/10.1002/14651858.CD009009.pub3"
        }
      ],
      "date": "2026.12.30"
    }
  ],
  "topics": [
    {
      "id": "cold",
      "say": "咳嗽、喉嚨、肚子不舒服",
      "service": "general",
      "asks": [
        "在家要怎麼照顧？",
        "什麼情況要趕快再來？",
        "需要請假休息嗎？"
      ]
    },
    {
      "id": "bp",
      "say": "血壓、血糖、血脂",
      "service": "chronic",
      "asks": [
        "我的數字要控制到多少？",
        "藥可以調整嗎？",
        "多久要回來追蹤？"
      ]
    },
    {
      "id": "sleep",
      "say": "睡不好、壓力大",
      "service": "lifestyle",
      "asks": [
        "可以先從哪個習慣改？",
        "需要做檢查嗎？",
        "一定要吃藥嗎？"
      ]
    },
    {
      "id": "report",
      "say": "健檢報告看不懂",
      "service": "prevention",
      "plain": true,
      "asks": [
        "紅字要緊嗎？",
        "哪一項要先處理？",
        "下次多久後再檢查？"
      ]
    },
    {
      "id": "vaccine",
      "say": "想打疫苗",
      "service": "vaccination",
      "plain": true,
      "asks": [
        "我適合打哪些疫苗？",
        "可以同一天打嗎？",
        "打完要注意什麼？"
      ]
    },
    {
      "id": "weight",
      "say": "想控制體重",
      "service": "lifestyle",
      "plain": true,
      "asks": [
        "我適合減多少？",
        "要先做哪些檢查？",
        "飲食和運動先改哪一個？"
      ]
    },
    {
      "id": "many",
      "say": "好幾個問題一起",
      "service": "integrated",
      "asks": [
        "哪個問題要先處理？",
        "這麼多藥會互相影響嗎？",
        "需要轉診嗎？"
      ]
    },
    {
      "id": "unsure",
      "say": "說不上來，就是不對勁",
      "service": "general",
      "asks": [
        "可能要往哪個方向查？",
        "需要做檢查嗎？",
        "我要觀察什麼？"
      ]
    }
  ],
  "hours": {
    "am": [
      9,
      12
    ],
    "pm": [
      14,
      18
    ]
  },
  "schedule": {
    "am": [
      null,
      "林予安",
      "陳以恆",
      "林予安",
      "陳以恆",
      "林予安",
      null
    ],
    "pm": [
      null,
      "陳以恆",
      "林予安",
      "陳以恆",
      "林予安",
      "陳以恆",
      "陳以恆"
    ]
  },
  "holidays": {
    "2027-01-01": "元旦"
  }
};
