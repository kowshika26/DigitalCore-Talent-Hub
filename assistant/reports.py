from flask import Flask,request,jsonify,Response
import csv
import io

reports=Flask(__name__,static_folder=None)
reports.config.update(MAX_CONTENT_LENGTH=512000,TRUSTED_HOSTS=["localhost","127.0.0.1","testserver"])
STAGES=("Applied","Screening","Interview","Offer","Hired","Declined")

@reports.get("/health")
def health():
    return jsonify(service="Flask reporting",status="UP")

@reports.post("/funnel")
def funnel():
    data=request.get_json(silent=True)
    if not isinstance(data,dict) or set(data)!={"histories"}:
        return jsonify(error="Only anonymous stage histories are accepted"),400
    histories=data["histories"]
    if not isinstance(histories,list) or len(histories)>10000 or any(
        not isinstance(h,list) or not h or h[0]!="Applied" or
        any(s not in STAGES for s in h) for h in histories
    ):
        return jsonify(error="Invalid stage history"),400
    rows=[]
    for stage in STAGES:
        reached=sum(stage in h for h in histories)
        current=sum(h[-1]==stage for h in histories)
        rows.append(dict(stage=stage,reached=reached,current=current,
            percent_of_total=round(100*reached/len(histories),1) if histories else 0))
    if request.args.get("format")=="csv":
        out=io.StringIO()
        writer=csv.DictWriter(out,fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
        return Response(out.getvalue(),mimetype="text/csv",headers={"Content-Disposition":"attachment; filename=funnel.csv"})
    return jsonify(total=len(histories),stages=rows)
