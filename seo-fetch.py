import json, urllib.request, sys, time
B = "https://oshtu-schedule.onrender.com/sb/rest/v1/rpc/"
K = "sb_publishable_DjYWqTHsA02JavCvE3y5Eg_xVNezrf1"
def rpc(name, body):
    for a in range(3):
        try:
            r = urllib.request.Request(B + name, data=json.dumps(body).encode(), headers={"apikey": K, "Content-Type": "application/json"})
            return json.load(urllib.request.urlopen(r, timeout=60))
        except Exception as e:
            err = e; time.sleep(2)
    raise err
out = {}
facs = rpc("oshtu_faculties", {})["data"]
out["faculties"] = [{"id": f["ID"], "name": str(f["DepartmentName"]).strip()} for f in facs]
groups = []
for f in out["faculties"]:
    for c in range(1, 7):
        for g in rpc("oshtu_groups", {"p_faculty": f["id"], "p_course": c})["data"] or []:
            groups.append({"id": g["ID"], "name": g["GroupName"].strip(), "fac": f["id"], "course": c})
out["groups"] = groups
deps = rpc("oshtu_departments", {})["data"]
out["departments"] = [{"id": d["ID"], "name": str(d["DepartmentName"]).strip()} for d in deps]
teachers = []
for d in out["departments"]:
    for t in rpc("oshtu_teachers", {"p_department": d["id"]})["data"] or []:
        teachers.append({"id": t["ID"], "name": " ".join(str(t["EmployeeFIO"]).split()), "dep": d["id"]})
out["teachers"] = teachers
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
print(len(out["faculties"]), "faculties,", len(groups), "groups,", len(out["departments"]), "departments,", len(teachers), "teachers")
