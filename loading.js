/* Imperial Loading: ES5-compatible state machine and GMod callback adapter. */
(function (root) {
    "use strict";
    var labels = {
        en: {connecting:"Waiting for game data", status:"Connection status", files:"Resource downloads",
            pending:"Waiting for file counts", complete:"File downloads complete", none:"No downloads reported",
            map:"Map", mode:"Game mode", slots:"Capacity", elapsed:"Elapsed", guide:"Community guidelines",
            tip:"Before you enter", waiting:"Awaiting server information", demo:"Browser preview", live:"Game connection",
            current:"Current resource", unknown:"Not reported"},
        tr: {connecting:"Oyun verisi bekleniyor", status:"Bağlantı durumu", files:"İçerik indirmeleri",
            pending:"Dosya sayısı bekleniyor", complete:"Dosya indirmeleri tamamlandı", none:"İndirme bildirilmedi",
            map:"Harita", mode:"Oyun modu", slots:"Kapasite", elapsed:"Geçen süre", guide:"Topluluk kuralları",
            tip:"Giriş yapmadan önce", waiting:"Sunucu bilgisi bekleniyor", demo:"Tarayıcı önizlemesi", live:"Oyun bağlantısı",
            current:"İndirilen içerik", unknown:"Bildirilmedi"}
    };
    function count(value) {
        if (typeof value !== "number" || !isFinite(value) || value < 0 || Math.floor(value) !== value || value > 2147483647) return null;
        return value;
    }
    function text(value, limit) {
        return typeof value === "string" ? value.replace(/[\x00-\x1f\x7f]/g," ").slice(0,limit || 180) : "";
    }
    function state() {
        return {server:"",map:"",mode:"",slots:null,total:null,needed:null,status:"",file:"",language:"en"};
    }
    function progress(s) {
        if (s.total === null || s.needed === null || s.needed > s.total) return {percent:null,done:null,kind:"pending"};
        if (s.total === 0) return {percent:null,done:0,kind:"none"};
        return {percent:Math.floor((s.total-s.needed)/s.total*100),done:s.total-s.needed,kind:s.needed===0?"complete":"active"};
    }
    function callbacks(s, render) {
        return {
            GameDetails:function(servername,serverurl,mapname,maxplayers,steamid,gamemode,volume,language) {
                s.server=text(servername); s.map=text(mapname,96); s.mode=text(gamemode,96);
                s.slots=count(maxplayers);
                if (typeof language==="string") {
                    var lang=language.toLowerCase().split(/[-_]/)[0];
                    if (labels[lang]) s.language=lang;
                }
                // Intentionally ignore URL, SteamID and volume; no tracking or autoplay.
                render();
            },
            SetFilesTotal:function(total) {
                var n=count(total); if(n===null) return;
                if(s.total!==null && s.total!==n) s.needed=null;
                s.total=n; render();
            },
            SetFilesNeeded:function(needed) {
                var n=count(needed); if(n===null) return;
                s.needed=n; render();
            },
            DownloadingFile:function(file) { s.file=text(file,220); render(); },
            SetStatusChanged:function(status) { s.status=text(status,220); render(); }
        };
    }
    var api={state:state,progress:progress,callbacks:callbacks,count:count};
    if(typeof module!=="undefined" && module.exports) { module.exports=api; return; }
    root.ImperialLoading=api;
    var doc=root.document, cfg=root.IMPERIAL_LOADING_CONFIG||{}, s=state();
    s.language=labels[cfg.defaultLanguage]?cfg.defaultLanguage:"en";
    var demo=/(?:^|[?&])demo(?:=1)?(?:&|$)/.test(root.location.search);
    var theme=/^(obsidian|herald|glacier)$/.test(cfg.theme)?cfg.theme:"obsidian";
    var match=/(?:^|[?&])theme=(obsidian|herald|glacier)(?:&|$)/.exec(root.location.search);
    if(match) theme=match[1];
    doc.body.className=theme;
    function el(id){return doc.getElementById(id);}
    function set(id,value){el(id).textContent=String(value);}
    function localized(group, fallback) {
        var data=cfg[group]||{};
        return data[s.language]||data.en||fallback;
    }
    var tipIndex=0, lastLanguage="";
    function render() {
        var l=labels[s.language], p=progress(s);
        doc.documentElement.lang=s.language;
        set("brand",text(cfg.brand)||"IMPERIAL / LOADING");
        set("subtitle",text(cfg.subtitle));
        set("connection",demo?l.demo:l.live);
        set("server",s.server||l.waiting);
        set("map-label",l.map);set("mode-label",l.mode);set("slots-label",l.slots);
        set("map",s.map||"—");set("mode",s.mode||"—");set("slots",s.slots===null?"—":s.slots);
        set("elapsed-label",l.elapsed);set("status-label",l.status);
        set("status",s.status||l.connecting);
        set("files-label",l.files);set("file-label",l.current);set("file",s.file||l.unknown);
        set("percent",p.percent===null?"—":p.percent+"%");
        set("counts",p.kind==="active"?p.done+" / "+s.total:p.kind==="complete"?l.complete:l[p.kind]);
        el("fill").style.width=p.percent===null?"0%":p.percent+"%";
        if(p.percent===null){el("meter").removeAttribute("aria-valuenow");}
        else {el("meter").setAttribute("aria-valuenow",p.percent);}
        el("meter").setAttribute("aria-label",l.files);
        set("guide-label",l.guide);set("tip-label",l.tip);
        var tips=localized("tips",[""]);
        set("tip",text(tips[tipIndex%Math.max(1,tips.length)],220));
        if(lastLanguage!==s.language){
            var list=el("rules"), rules=localized("rules",[]);
            while(list.firstChild)list.removeChild(list.firstChild);
            for(var i=0;i<Math.min(6,rules.length);i++){
                var item=doc.createElement("li");
                item.textContent=text(rules[i],140);list.appendChild(item);
            }
            lastLanguage=s.language;
        }
    }
    var cb=callbacks(s,render);
    for(var name in cb){if(Object.prototype.hasOwnProperty.call(cb,name))root[name]=cb[name];}
    var start=Date.now();
    function clock(){
        var n=Math.max(0,Math.floor((Date.now()-start)/1000));
        function pad(v){return v<10?"0"+v:String(v);}
        set("elapsed",pad(Math.floor(n/60))+":"+pad(n%60));
    }
    render();clock();root.setInterval(clock,1000);
    root.setInterval(function(){tipIndex++;render();},8000);
    if(demo){
        cb.GameDetails("Example Community","","gm_construct",64,"","sandbox",0,s.language);
        cb.SetStatusChanged("Preparing example content…");
        cb.SetFilesTotal(24);cb.SetFilesNeeded(24);
        var left=24, timer=root.setInterval(function(){
            left--;cb.SetFilesNeeded(left);cb.DownloadingFile("materials/example/resource_"+(24-left)+".vtf");
            if(left===0){root.clearInterval(timer);cb.SetStatusChanged("Demo: downloads complete");cb.DownloadingFile("");}
        },300);
    }
}(typeof window!=="undefined"?window:this));
