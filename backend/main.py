from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_f(): return 0.95 + random.random() * 0.1

@app.get("/api/sales/performance")
def get_sales_perf():
    f = get_f()
    provinces = ["北京市", "上海市", "广东省", "江苏省", "浙江省", "安徽省", "山东省", "河南省"]
    regions = ["华东大区", "华南大区", "华北大区", "西南大区", "华中大区"]
    subs = ["一区", "二区", "三区", "四区"]
    srs = ["Jack Lee", "钟英雄", "蔡美子", "Alex Hulu", "高大威"]
    
    # 模拟多样化的详表数据
    table_data = []
    for i in range(len(srs)):
        rf = 0.9 + random.random() * 0.2
        table_data.append({
            "region": regions[i % len(regions)],
            "sub": regions[i % len(regions)][0:2] + subs[i % len(subs)],
            "sr": srs[i % len(srs)],
            "p_target": f"{round(2000 * rf):,}",
            "p_in": f"{round(2400 * rf):,}",
            "p_ach": f"{round(120 * rf)}%",
            "p_out": f"{round(2200 * rf):,}",
            "p_out_ach": f"{round(110 * rf)}%",
            "p_growth": f"{round(15 * rf)}%",
            "q_target": f"{round(6000 * rf):,}",
            "q_in": f"{round(7200 * rf):,}",
            "q_ach": f"{round(120 * rf)}%",
            "q_out": f"{round(6800 * rf):,}",
            "q_out_ach": f"{round(113 * rf)}%",
            "q_growth": f"{round(18 * rf)}%"
        })

    return {
        "kpis": {
            "p": {"target": 22913, "actual": round(12568*f), "lp": 7.2, "ly": -3.7},
            "q": {"target": 50502, "actual": round(27568*f), "lp": 9.8, "ly": -8.7},
            "ytd": {"target": 77123, "actual": round(70011*f), "lp": 3.5, "ly": -1.1}
        },
        "trend": {
            "labels": ['P1','P2','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13'],
            "actual": [round(random.randint(2000, 4000)*f) for _ in range(13)],
            "target": [round(3000) for _ in range(13)],
            "growth": [round(random.uniform(5, 35), 1) for _ in range(13)]
        },
        "map": [{"name": p, "value": round(random.randint(5000, 25000)*f), "target": 20000, "actual": 20000, "ach": 100, "growth": 5} for p in provinces],
        "channel": [{"name": "RTM", "ach": 62, "togo": 38}, {"name": "经销商", "ach": 66, "togo": 34}, {"name": "直营", "ach": 36, "togo": 64}, {"name": "NKA", "ach": 64, "togo": 36}],
        "product": [{"name": "自检颗粒", "val": 5200}, {"name": "喷雾", "val": 4800}, {"name": "大颗粒", "val": 4200}, {"name": "Vdiet", "val": 3800}, {"name": "VCN", "val": 3200}],
        "table": table_data
    }

@app.get("/api/topline/scorecard")
def get_topline():
    f = get_f()
    return {
        "sales": {"target": 20243, "actual": round(33037*f), "growth": 35.0},
        "behavior": {"active": 56838, "visited": round(42071*f), "avgVisit": 26.9},
        "vet": {"sessions": 11254, "attendees": round(36562*f), "coverage": 36562},
        "market": {"rank": "No.1", "share": 80.5, "growth": 63.7},
        "common_trend": {
            "labels": ['P1','P2','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13'],
            "actual": [round(v*f) for v in [2400, 2800, 3100, 2900, 3500, 3800, 3200, 3600, 4000, 3800, 4200, 3900, 4237]],
            "growth": [20, 33, 41, 26, 46, 52, 23, 33, 43, 31, 40, 26, 31]
        },
        "ranking": [{"rank": i+1, "name": f"Rep_{i+1}", "area": "华东一区", "region": "华东大区", "val": f"{round(5000-i*200):,}", "rate": f"{160-i*10}%", "visits": 150-i*10, "cov": "90%", "edu": 40-i*5} for i in range(5)]
    }

@app.get("/api/market/performance")
def get_market_perf():
    f = get_f()
    return {
        "kpis": {
            "market_vol": {"val": 20085 * f, "trend": 35.6},
            "market_sales": {"val": 12035 * f, "trend": 21.3},
            "market_price": {"val": 35.2 * f, "trend": -10.7},
            "rc_vol": {"val": 8513 * f, "trend": 12.4},
            "rc_sales": {"val": 5233 * f, "trend": -2.1},
            "rc_price": {"val": 42.8 * f, "trend": 5.4}
        },
        "trends": {
            "labels": ['P1','P2','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13'],
            "market": [round(v*f) for v in [150, 160, 170, 155, 180, 190, 175, 200, 210, 195, 220, 230, 240]],
            "rc": [round(v*f) for v in [150, 160, 170, 155, 180, 190, 175, 200, 210, 195, 220, 230, 240]],
            "rc_share": [42, 44, 45, 43, 46, 48, 47, 50, 52, 51, 53, 54, 55]
        }
    }

@app.get("/api/sales/execution")
def get_sales_exec():
    f = get_f()
    return {
        "coverage": {
            "total_service": round(81254 * f),
            "total_visit": round(36562 * f),
            "active_stores": round(14254 * f),
            "active_rate": 75.6 * f,
            "rate": 64.2
        },
        "visit": {
            "target": round(65321 * f),
            "actual": round(26457 * f),
            "sr_count": round(22549 * f),
            "avg_visit": 1938 * f,
            "rate": 87.8
        },
        "display": [52.6, 61.9, 85.3, 66.5, 71.4, 85.7]
    }

@app.get("/api/vet/education")
def get_vet_edu():
    f = get_f()
    return {
        "all": {"target": 20508 * f, "actual": 12513 * f, "person": 35789 * f, "ach": 60.2},
        "lunch": {"target": 20114 * f, "actual": 45007 * f, "person": 30457 * f, "ach": 48.7},
        "salon": {"target": 78000 * f, "actual": 80102 * f, "person": 99856 * f, "ach": 88.5},
        "effectiveness": {
            "with_train": 42124 * f,
            "without_train": 11143 * f,
            "trend": [41874, 30456, 55789, 39365, 20002, 52233]
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
