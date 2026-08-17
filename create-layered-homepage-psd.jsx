#target photoshop

app.displayDialogs = DialogModes.NO;
app.preferences.rulerUnits = Units.PIXELS;

var W = 1536;
var H = 1024;
var OUT_DIR = "C:/Users/ASUS/Documents/医院";
var PSD_PATH = OUT_DIR + "/综合缴费及凭证数字化管理平台-首页-分层矢量.psd";
var PNG_PATH = OUT_DIR + "/综合缴费及凭证数字化管理平台-首页-分层矢量-preview.png";

function rgb(hex) {
  hex = hex.replace("#", "");
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16)
  };
}

function makeColor(hex) {
  var c = new SolidColor();
  var v = rgb(hex);
  c.rgb.red = v.r;
  c.rgb.green = v.g;
  c.rgb.blue = v.b;
  return c;
}

function makeGroup(name, parent) {
  var g = parent ? parent.layerSets.add() : app.activeDocument.layerSets.add();
  g.name = name;
  return g;
}

function moveInto(layer, group) {
  if (group) layer.move(group, ElementPlacement.INSIDE);
  return layer;
}

function shapeLayer(name, x, y, w, h, radius, colorHex, opacity, group) {
  var d = new ActionDescriptor();
  var r = new ActionReference();
  r.putClass(stringIDToTypeID("contentLayer"));
  d.putReference(charIDToTypeID("null"), r);

  var layerDesc = new ActionDescriptor();
  var solidDesc = new ActionDescriptor();
  var colorDesc = new ActionDescriptor();
  var v = rgb(colorHex);
  colorDesc.putDouble(charIDToTypeID("Rd  "), v.r);
  colorDesc.putDouble(charIDToTypeID("Grn "), v.g);
  colorDesc.putDouble(charIDToTypeID("Bl  "), v.b);
  solidDesc.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), colorDesc);
  layerDesc.putObject(charIDToTypeID("Type"), stringIDToTypeID("solidColorLayer"), solidDesc);

  var shapeDesc = new ActionDescriptor();
  shapeDesc.putUnitDouble(charIDToTypeID("Top "), charIDToTypeID("#Pxl"), y);
  shapeDesc.putUnitDouble(charIDToTypeID("Left"), charIDToTypeID("#Pxl"), x);
  shapeDesc.putUnitDouble(charIDToTypeID("Btom"), charIDToTypeID("#Pxl"), y + h);
  shapeDesc.putUnitDouble(charIDToTypeID("Rght"), charIDToTypeID("#Pxl"), x + w);
  shapeDesc.putUnitDouble(charIDToTypeID("Rds "), charIDToTypeID("#Pxl"), radius);
  layerDesc.putObject(charIDToTypeID("Shp "), stringIDToTypeID("roundedRectangle"), shapeDesc);

  d.putObject(charIDToTypeID("Usng"), stringIDToTypeID("contentLayer"), layerDesc);
  executeAction(charIDToTypeID("Mk  "), d, DialogModes.NO);

  var layer = app.activeDocument.activeLayer;
  layer.name = name;
  layer.opacity = opacity;
  return moveInto(layer, group);
}

function textLayer(name, txt, x, y, size, colorHex, group, weight) {
  var layer = app.activeDocument.artLayers.add();
  layer.kind = LayerKind.TEXT;
  layer.name = name;
  layer.textItem.contents = txt;
  layer.textItem.position = [x, y];
  layer.textItem.size = UnitValue(size, "px");
  layer.textItem.color = makeColor(colorHex);
  try {
    layer.textItem.font = weight === "bold" ? "MicrosoftYaHeiUI-Bold" : "MicrosoftYaHeiUI";
  } catch (e) {
    try { layer.textItem.font = "MicrosoftYaHei"; } catch (ee) {}
  }
  return moveInto(layer, group);
}

function bar(name, x, y, w, h, colorHex, opacity, group) {
  return shapeLayer(name, x, y, w, h, Math.min(h / 2, 12), colorHex, opacity, group);
}

function glassPanel(name, x, y, w, h, r, group) {
  var g = makeGroup(name, group);
  shapeLayer("shadow soft blue depth", x + 12, y + 18, w, h, r, "#6EA8DD", 10, g);
  shapeLayer("outer silver blue rim", x - 1, y - 1, w + 2, h + 2, r + 1, "#D8E7F6", 76, g);
  shapeLayer("milky translucent glass body", x, y, w, h, r, "#F8FCFF", 86, g);
  shapeLayer("inner ice blue wash", x + 10, y + 12, w - 20, h - 24, Math.max(r - 8, 8), "#EAF5FF", 42, g);
  shapeLayer("top white reflected edge", x + 18, y + 14, w - 36, 3, 2, "#FFFFFF", 92, g);
  shapeLayer("left silver refractive edge", x + 12, y + 28, 3, h - 56, 2, "#B7CDE4", 34, g);
  shapeLayer("diagonal glass sheen", x + Math.round(w * 0.12), y + 16, Math.round(w * 0.58), 8, 4, "#FFFFFF", 38, g);
  return g;
}

function metricCard(name, x, y, w, title, value, badge, colorHex, group) {
  var g = glassPanel(name, x, y, w, 116, 22, group);
  textLayer("label " + title, title, x + 24, y + 34, 16, "#5D7190", g);
  textLayer("value " + title, value, x + 24, y + 76, 30, "#183B62", g, "bold");
  bar("status accent " + title, x + w - 58, y + 28, 30, 30, colorHex, 88, g);
  textLayer("badge " + title, badge, x + w - 106, y + 86, 14, colorHex, g);
}

function navItem(name, label, y, active, group) {
  if (active) {
    shapeLayer("active glow " + name, 30, y - 18, 188, 44, 14, "#E5F8F1", 92, group);
    shapeLayer("active mint rail " + name, 34, y - 11, 5, 28, 3, "#6ED3AC", 100, group);
  }
  shapeLayer("icon capsule " + name, 56, y - 13, 26, 26, 8, active ? "#6ED3AC" : "#D9E8F7", active ? 100 : 82, group);
  textLayer("text " + name, label, 96, y + 6, 16, active ? "#173B63" : "#73849D", group, active ? "bold" : "normal");
}

function miniLineChart(group, x, y, colorHex) {
  bar("chart base line", x, y + 80, 256, 3, "#D4E4F2", 70, group);
  bar("chart segment 1", x + 8, y + 60, 54, 5, colorHex, 72, group);
  bar("chart segment 2", x + 68, y + 38, 64, 5, colorHex, 82, group);
  bar("chart segment 3", x + 142, y + 22, 48, 5, colorHex, 88, group);
  bar("chart segment 4", x + 198, y + 46, 46, 5, colorHex, 72, group);
  shapeLayer("chart point 1", x + 58, y + 56, 11, 11, 5, "#FFFFFF", 100, group);
  shapeLayer("chart point 2", x + 128, y + 34, 11, 11, 5, "#FFFFFF", 100, group);
  shapeLayer("chart point 3", x + 186, y + 18, 11, 11, 5, "#FFFFFF", 100, group);
}

var doc = app.documents.add(UnitValue(W, "px"), UnitValue(H, "px"), 144, "综合缴费及凭证数字化管理平台-首页-分层矢量", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);

var bg = makeGroup("00 背景与环境光");
shapeLayer("base pale blue #F4F8FC", 0, 0, W, H, 0, "#F4F8FC", 100, bg);
shapeLayer("top cold light band", 0, 0, W, 256, 0, "#FFFFFF", 62, bg);
shapeLayer("right cyan atmospheric wash", 1030, 80, 380, 760, 190, "#DDF5F6", 42, bg);
shapeLayer("center ice blue atmospheric wash", 426, 132, 662, 562, 220, "#E5F2FF", 58, bg);
shapeLayer("bottom lavender reflection", 230, 790, 1020, 178, 80, "#ECECFF", 46, bg);

var shell = makeGroup("01 应用框架");
glassPanel("left translucent navigation shell", 24, 28, 210, 968, 30, shell);
textLayer("brand title", "综合缴费", 58, 82, 24, "#173B63", shell, "bold");
textLayer("brand subtitle", "凭证数字化管理平台", 58, 110, 14, "#6D829B", shell);
navItem("home", "平台首页", 164, true, shell);
navItem("payment", "综合缴费", 222, false, shell);
navItem("invoice", "数电发票", 280, false, shell);
navItem("voucher", "凭证池", 338, false, shell);
navItem("reconcile", "交易对账", 396, false, shell);
navItem("risk", "风险预警", 454, false, shell);
navItem("report", "统计分析", 512, false, shell);
navItem("system", "系统配置", 570, false, shell);
shapeLayer("bottom user avatar", 58, 920, 38, 38, 16, "#BCD4EE", 100, shell);
textLayer("bottom user name", "财务中心", 110, 940, 15, "#405A78", shell, "bold");
textLayer("bottom user role", "Finance Admin", 110, 962, 12, "#8A9BB1", shell);

var top = makeGroup("02 顶部状态栏");
textLayer("page title", "平台首页", 280, 74, 32, "#15395F", top, "bold");
textLayer("page description", "全院非医疗缴费、开票、对账与凭证风险的统一监控视图", 280, 105, 15, "#647A94", top);
glassPanel("search command bar", 946, 46, 300, 54, 18, top);
textLayer("search placeholder", "搜索订单 / 凭证 / 发票", 982, 80, 14, "#7B8EA7", top);
shapeLayer("notification bell", 1272, 48, 48, 48, 18, "#FFFFFF", 88, top);
shapeLayer("notification red dot", 1304, 58, 10, 10, 5, "#F06B6B", 100, top);
shapeLayer("user head", 1342, 46, 138, 54, 18, "#FFFFFF", 86, top);
textLayer("user text", "2026-08-15", 1370, 80, 14, "#48607D", top);

var metrics = makeGroup("03 顶部关键指标卡");
metricCard("card 今日收款", 280, 132, 214, "今日收款", "¥ 82.6万", "+12.8%", "#438DF4", metrics);
metricCard("card 待开票", 516, 132, 214, "待开票", "318", "自动派单", "#8C7CF6", metrics);
metricCard("card 对账差异", 752, 132, 214, "对账差异", "17", "需复核", "#F2AA46", metrics);
metricCard("card 凭证风险", 988, 132, 214, "凭证风险", "23", "预警", "#F16B6B", metrics);
metricCard("card 今日核销", 1224, 132, 214, "今日核销", "1,246", "98.7%", "#5ECFA8", metrics);

var center = makeGroup("04 中心空间卡片轮播");
glassPanel("rear lavender completed card", 374, 348, 360, 260, 32, center);
textLayer("rear stage", "数电发票", 420, 398, 24, "#675FB4", center, "bold");
textLayer("rear note", "自动生成 186 张，待人工复核 21 张", 420, 434, 15, "#7C87A0", center);
shapeLayer("rear progress lavender", 420, 540, 236, 12, 6, "#9287F7", 84, center);

glassPanel("front primary glass collection card", 596, 300, 454, 336, 38, center);
textLayer("front eyebrow", "当前重点流程", 646, 358, 16, "#5D7190", center);
textLayer("front title", "凭证智能收单", 646, 402, 34, "#173B63", center, "bold");
textLayer("front desc 1", "OCR 结构化、验真验重、合规预审", 646, 440, 17, "#5A6F89", center);
textLayer("front desc 2", "与报销单、入账反馈形成闭环", 646, 468, 17, "#5A6F89", center);
shapeLayer("front mint active pill", 646, 505, 142, 38, 16, "#E5F8F1", 96, center);
textLayer("front pill text", "当前处理", 674, 531, 15, "#268E72", center, "bold");
shapeLayer("front voucher icon sheet", 844, 388, 86, 112, 18, "#FFFFFF", 94, center);
bar("front icon line 1", 862, 414, 48, 4, "#AFC5DE", 70, center);
bar("front icon line 2", 862, 438, 38, 4, "#AFC5DE", 70, center);
shapeLayer("front icon stamp", 884, 462, 30, 30, 12, "#6ED3AC", 90, center);
shapeLayer("front base reflection", 626, 600, 380, 10, 5, "#FFFFFF", 70, center);

glassPanel("rear blue reconciliation card", 960, 348, 330, 260, 32, center);
textLayer("right rear stage", "交易对账", 1006, 398, 24, "#246BB9", center, "bold");
textLayer("right rear note", "微信、票据、订单自动比对", 1006, 434, 15, "#7C87A0", center);
shapeLayer("right rear progress blue", 1006, 540, 196, 12, 6, "#438DF4", 80, center);

var insight = makeGroup("05 右侧智能详情面板");
glassPanel("smart detail panel", 1180, 276, 296, 478, 30, insight);
textLayer("detail title", "智能风险详情", 1218, 336, 24, "#173B63", insight, "bold");
textLayer("detail subtitle", "凭证池实时审核", 1218, 366, 14, "#73849D", insight);
shapeLayer("risk amber card", 1218, 396, 220, 78, 18, "#FFF5E6", 96, insight);
textLayer("risk amber title", "重复提交疑似", 1240, 426, 16, "#9B6124", insight, "bold");
textLayer("risk amber desc", "8 条待确认", 1240, 452, 14, "#B37A35", insight);
shapeLayer("risk red card", 1218, 492, 220, 78, 18, "#FFF0F0", 96, insight);
textLayer("risk red title", "发票验真失败", 1240, 522, 16, "#A44949", insight, "bold");
textLayer("risk red desc", "3 条需退回", 1240, 548, 14, "#B65D5D", insight);
shapeLayer("risk green card", 1218, 588, 220, 78, 18, "#EAFBF5", 96, insight);
textLayer("risk green title", "自动通过", 1240, 618, 16, "#268E72", insight, "bold");
textLayer("risk green desc", "今日 742 张", 1240, 644, 14, "#469D84", insight);
bar("detail action button", 1218, 698, 220, 42, "#438DF4", 92, insight);
textLayer("detail action text", "查看处理队列", 1274, 724, 15, "#FFFFFF", insight, "bold");

var leftMid = makeGroup("06 左侧趋势与队列");
glassPanel("collection trend panel", 280, 276, 276, 260, 26, leftMid);
textLayer("trend title", "收缴趋势", 318, 330, 22, "#173B63", leftMid, "bold");
textLayer("trend meta", "近 7 日非医疗缴费", 318, 358, 14, "#73849D", leftMid);
miniLineChart(leftMid, 318, 398, "#438DF4");
textLayer("trend amount", "¥ 486.2万", 318, 505, 28, "#173B63", leftMid, "bold");

glassPanel("work queue panel", 280, 562, 276, 192, 26, leftMid);
textLayer("queue title", "待办队列", 318, 616, 22, "#173B63", leftMid, "bold");
bar("queue mint", 318, 650, 178, 10, "#6ED3AC", 90, leftMid);
bar("queue blue", 318, 682, 214, 10, "#438DF4", 78, leftMid);
bar("queue amber", 318, 714, 132, 10, "#F2AA46", 82, leftMid);

var timeline = makeGroup("07 底部业务流程时间线");
glassPanel("timeline shell", 280, 790, 1196, 170, 30, timeline);
textLayer("timeline title", "今日闭环进度", 324, 844, 22, "#173B63", timeline, "bold");
var tx = 324;
var labels = ["项目配置", "应收发布", "用户缴费", "核销/退款", "数电开票", "交易对账", "凭证入账"];
var colors = ["#9287F7", "#438DF4", "#6ED3AC", "#6ED3AC", "#9287F7", "#F2AA46", "#438DF4"];
for (var i = 0; i < labels.length; i++) {
  shapeLayer("timeline node " + (i + 1), tx + i * 158, 888, 28, 28, 12, colors[i], 94, timeline);
  if (i < labels.length - 1) bar("timeline connector " + (i + 1), tx + i * 158 + 35, 900, 116, 5, "#D1E2F2", 82, timeline);
  textLayer("timeline label " + (i + 1), labels[i], tx + i * 158 - 16, 938, 14, "#5A6F89", timeline);
}

var notes = makeGroup("99 设计说明");
textLayer("note layer", "PSD 分层矢量首页：浅蓝白背景、薄玻璃、银边高光、蓝主操作、薄荷当前态、薰衣草完成态、琥珀/红色风险态。", 280, 1000, 13, "#8A9BB1", notes);

var psdOptions = new PhotoshopSaveOptions();
psdOptions.layers = true;
psdOptions.alphaChannels = true;
psdOptions.embedColorProfile = true;
doc.saveAs(new File(PSD_PATH), psdOptions, true, Extension.LOWERCASE);

var pngOptions = new PNGSaveOptions();
doc.saveAs(new File(PNG_PATH), pngOptions, true, Extension.LOWERCASE);

doc.close(SaveOptions.DONOTSAVECHANGES);
