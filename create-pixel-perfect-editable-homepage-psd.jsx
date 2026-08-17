#target photoshop

app.displayDialogs = DialogModes.NO;
app.preferences.rulerUnits = Units.PIXELS;

var W = 1536;
var H = 1024;
var ROOT = File($.fileName).parent.fsName;
var REF = ROOT + "/platform-homepage-reference.png";
var PSD_PATH = ROOT + "/homepage-pixel-perfect-editable.psd";
var PNG_PATH = ROOT + "/homepage-pixel-perfect-editable-preview.png";

function rgb(hex) {
  hex = hex.replace("#", "");
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16)
  };
}

function solid(hex) {
  var c = new SolidColor();
  var v = rgb(hex);
  c.rgb.red = v.r;
  c.rgb.green = v.g;
  c.rgb.blue = v.b;
  return c;
}

function group(name, parent) {
  var g = parent ? parent.layerSets.add() : app.activeDocument.layerSets.add();
  g.name = name;
  return g;
}

function into(layer, parent) {
  if (parent) layer.move(parent, ElementPlacement.INSIDE);
  return layer;
}

function rect(name, x, y, w, h, r, color, opacity, parent) {
  var layer = app.activeDocument.artLayers.add();
  layer.name = name;
  layer.opacity = opacity;
  app.activeDocument.selection.select([
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h]
  ]);
  app.activeDocument.selection.fill(solid(color), ColorBlendMode.NORMAL, 100, false);
  app.activeDocument.selection.deselect();
  return into(layer, parent);
}

function ellipse(name, x, y, w, h, color, opacity, parent) {
  return rect(name + " / ellipse approximation", x, y, w, h, 0, color, opacity, parent);
}

function text(name, content, x, y, size, color, parent, bold) {
  var layer = app.activeDocument.artLayers.add();
  layer.kind = LayerKind.TEXT;
  layer.name = name;
  layer.textItem.contents = content;
  layer.textItem.position = [x, y];
  layer.textItem.size = UnitValue(size, "px");
  layer.textItem.color = solid(color);
  try {
    layer.textItem.font = bold ? "MicrosoftYaHeiUI-Bold" : "MicrosoftYaHeiUI";
  } catch (e) {
    try { layer.textItem.font = bold ? "MicrosoftYaHei-Bold" : "MicrosoftYaHei"; } catch (ee) {}
  }
  return into(layer, parent);
}

function lineRect(name, x, y, w, h, color, opacity, parent) {
  return rect(name, x, y, w, h, Math.min(h / 2, 8), color, opacity, parent);
}

function glass(name, x, y, w, h, r, parent) {
  var g = group(name, parent);
  rect("shadow / blue depth", x + 4, y + 10, w, h, r, "#9DC9F0", 18, g);
  rect("outer rim / hairline", x, y, w, h, r, "#FFFFFF", 66, g);
  rect("body / milky glass", x + 1, y + 1, w - 2, h - 2, r - 1, "#F8FCFF", 78, g);
  rect("inner blue wash", x + 6, y + 8, w - 12, h - 16, Math.max(r - 8, 4), "#EAF6FF", 38, g);
  rect("top white refraction", x + 12, y + 10, w - 24, 2, 1, "#FFFFFF", 92, g);
  return g;
}

function kpi(parent, name, x, iconColor, title, value, unit, delta, lineColor) {
  var g = glass(name, x, 120, 274, 154, 10, parent);
  ellipse("icon glow", x + 18, 150, 68, 68, iconColor, 24, g);
  ellipse("icon plate", x + 32, 164, 40, 40, iconColor, 82, g);
  text("title", title, x + 98, 164, 18, "#0F2F55", g, true);
  text("value", value, x + 98, 208, 34, title == "凭证风险" ? "#E5483E" : "#112B4A", g, true);
  text("unit", unit, x + 210, 208, 16, "#314B68", g, false);
  text("delta", delta, x + 98, 247, 14, lineColor, g, false);
  lineRect("spark 1", x + 208, 242, 20, 3, lineColor, 80, g);
  lineRect("spark 2", x + 232, 232, 19, 3, lineColor, 80, g);
  lineRect("spark 3", x + 256, 238, 14, 3, lineColor, 80, g);
}

function taskCard(parent, name, x, y, w, h, color, title, status, num, rate, scale) {
  var g = glass(name, x, y, w, h, 8, parent);
  text("title", title, x + 32, y + 58, 19 * scale, "#102F55", g, true);
  ellipse("icon soft glow", x + w / 2 - 25, y + 100, 50, 50, color, 22, g);
  rect("icon block", x + w / 2 - 18, y + 116, 36, 40, 7, color, 84, g);
  ellipse("check badge", x + w / 2 + 10, y + 136, 24, 24, "#55D9C1", 86, g);
  text("status", status, x + 32, y + h - 132, 14, "#6A7F99", g, false);
  text("num", num, x + 32, y + h - 96, 22 * scale, "#163A66", g, true);
  text("unit", "笔", x + 84, y + h - 96, 13, "#5F7590", g, false);
  lineRect("track", x + 30, y + h - 48, w - 60, 8, "#D7E8F6", 70, g);
  lineRect("progress", x + 30, y + h - 48, Math.round((w - 60) * rate), 8, color, 84, g);
  text("rate", Math.round(rate * 100) + "%", x + w - 48, y + h - 38, 12, "#45617E", g, false);
  return g;
}

function buildEditableApproximation() {
  var editable = group("01 可编辑矢量重建层 / editable vector rebuild - hidden by default");

  var bg = group("00 背景与大气光", editable);
  rect("background pale blue", 0, 0, W, H, 0, "#F4F9FF", 100, bg);
  ellipse("center cold glow", 330, 125, 770, 690, "#DDEEFF", 58, bg);
  ellipse("right aqua glow", 1140, 265, 285, 575, "#D8F4F4", 50, bg);
  rect("floor reflection wash", 260, 736, 992, 112, 56, "#EAF7FF", 55, bg);

  var side = group("01 左侧导航", editable);
  rect("sidebar shell", 0, 0, 258, 1024, 0, "#E8F5FF", 78, side);
  ellipse("hospital logo circle", 28, 39, 42, 42, "#138BFF", 100, side);
  text("hospital name", "河南省人民医院", 82, 58, 20, "#0E315B", side, true);
  text("platform name", "综合缴费及凭证管理平台", 82, 78, 12, "#496985", side, false);
  rect("nav active bg", 25, 140, 205, 56, 8, "#D8ECFF", 94, side);
  text("nav active text", "综合工作台", 82, 174, 18, "#0279FF", side, true);
  var labels = ["收缴管理", "数电发票", "对账管理", "统计分析", "智能收单", "系统管理"];
  for (var i = 0; i < labels.length; i++) {
    ellipse("nav icon " + labels[i], 42, 232 + i * 64, 20, 20, "#1D8BFF", 70, side);
    text("nav text " + labels[i], labels[i], 82, 248 + i * 64, 16, "#3C5A78", side, false);
  }
  glass("bottom time capsule", 26, 918, 204, 64, 8, side);
  text("time", "2025-06-04 10:30:45", 80, 944, 12, "#4D6B8D", side, false);
  text("weekday", "星期三", 80, 966, 12, "#4D6B8D", side, false);

  var top = group("02 顶栏", editable);
  glass("top header shell", 258, 0, 1278, 92, 12, top);
  text("workspace title", "综合工作台", 346, 66, 22, "#122F54", top, true);
  glass("search box", 1042, 40, 255, 34, 9, top);
  text("search placeholder", "搜索功能、单据、患者信息", 1076, 62, 12, "#8BA0B4", top, false);
  ellipse("avatar", 1371, 43, 28, 28, "#1D8BFF", 80, top);
  text("admin", "财务管理员⌄", 1410, 62, 14, "#123053", top, true);

  var cards = group("03 顶部指标卡", editable);
  kpi(cards, "今日收款", 287, "#2F9CFF", "今日收款", "312.58", "万元", "较昨日 +12.45%", "#2D94FF");
  kpi(cards, "待核销", 584, "#3DDDC8", "待核销", "26", "笔", "较昨日 -8.33%", "#3BCFBE");
  kpi(cards, "开票成功", 872, "#8368FF", "开票成功", "98.7", "%", "较昨日 +1.32%", "#7E67FF");
  kpi(cards, "凭证风险", 1181, "#FF6B61", "凭证风险", "8", "项", "较昨日 +2 项", "#F14F45");

  var board = group("04 业务任务看板", editable);
  text("section marker", "▌ 业务任务看板", 303, 330, 20, "#0F2F55", board, true);
  taskCard(board, "应收导入", 320, 410, 136, 333, "#1D8BFF", "应收导入", "累计导入", "1,248", .70, .86);
  taskCard(board, "缴费订单", 438, 400, 142, 343, "#2795FF", "缴费订单", "待处理", "145", .75, .9);
  taskCard(board, "办理确认", 558, 391, 150, 352, "#2B9DFF", "办理确认", "待确认", "326", .60, .92);
  taskCard(board, "数电开票", 688, 372, 184, 391, "#2ECDB2", "数电开票", "今日开票", "1,352", .87, 1);
  taskCard(board, "凭证归集", 872, 395, 120, 348, "#7968F5", "凭证归集", "待归集", "238", .68, .86);
  taskCard(board, "风险核验", 992, 408, 108, 335, "#F8994B", "风险核验", "待核验", "18", .38, .82);
  taskCard(board, "对账完成", 1102, 418, 96, 325, "#8C7BF5", "对账完成", "今日完成", "96", .39, .78);
  lineRect("center completion track", 619, 836, 378, 10, "#CFE3F5", 80, board);
  lineRect("center completion bar", 619, 836, 322, 10, "#168DFF", 90, board);
  text("completion", "87% 完成率", 710, 817, 28, "#355B8A", board, true);

  var right = group("05 右侧详情", editable);
  glass("smart detail tab", 1268, 298, 238, 58, 9, right);
  text("smart detail", "智能详情", 1288, 336, 15, "#14345B", right, true);
  glass("invoice pending panel", 1268, 378, 238, 254, 8, right);
  text("invoice pending title", "开票审核待处理", 1288, 416, 18, "#173B63", right, true);
  text("invoice pending num", "12", 1288, 455, 30, "#EF4D42", right, true);
  text("invoice pending unit", "笔", 1330, 455, 13, "#4F6985", right, false);
  text("invoice pending list", "• 普通门诊费用           6 笔\n• 住院费用               4 笔\n• 检查检验费用           2 笔", 1288, 492, 14, "#56728F", right, false);
  rect("process button", 1288, 578, 198, 36, 8, "#DDEEFF", 96, right);
  text("process button text", "去处理", 1366, 602, 16, "#0079FF", right, true);
  glass("ai panel", 1268, 644, 238, 214, 8, right);
  text("ai title", "AI助手建议", 1288, 676, 15, "#173B63", right, true);
  text("ai copy", "检测到部分凭证存在开票信息\n不完整的问题，建议优先处理\n以降低风险。", 1288, 724, 14, "#3F5A78", right, false);
  rect("ai detail button", 1288, 808, 82, 32, 7, "#BDEFE5", 90, right);
  text("ai button text", "查看详情", 1304, 830, 14, "#00A783", right, true);

  var tl = group("06 底部业务进度", editable);
  glass("timeline shell", 287, 870, 1220, 138, 8, tl);
  text("timeline title", "▌ 今日业务进度", 306, 896, 17, "#0F2F55", tl, true);
  lineRect("timeline main line", 354, 944, 1072, 4, "#BCD7F0", 70, tl);
  var times = ["08:00", "08:30", "09:15", "10:00", "11:00", "14:00", "16:00", "18:00"];
  var steps = ["系统启动", "应收导入", "缴费订单", "数电开票", "凭证归集", "风险核验", "对账完成", "数据归档"];
  for (var j = 0; j < times.length; j++) {
    var x = 357 + j * 153;
    ellipse("timeline node " + steps[j], x - 6, 938, 12, 12, j <= 3 ? "#168DFF" : "#B8CADC", 100, tl);
    text("time " + j, times[j], x - 18, 928, 12, j == 3 ? "#0079FF" : "#8AA0B5", tl, false);
    text("step " + j, steps[j], x - 28, 970, 13, "#16385F", tl, j == 3);
    text("status " + j, j < 2 ? "完成" : (j < 4 ? "进行中" : "待开始"), x - 14, 992, 12, j == 3 ? "#0079FF" : "#7E93A9", tl, false);
  }

  editable.visible = false;
  return editable;
}

function writeLog(message) {
  var logFile = new File(ROOT + "/homepage-psd-script-error.log");
  logFile.encoding = "UTF8";
  logFile.open("w");
  logFile.write(message);
  logFile.close();
}

try {
var doc = app.documents.add(UnitValue(W, "px"), UnitValue(H, "px"), 144, "综合缴费及凭证数字化管理平台-首页-一比一可编辑矢量", NewDocumentMode.RGB, DocumentFill.WHITE);

var refDoc = app.open(new File(REF));
refDoc.selection.selectAll();
refDoc.selection.copy();
refDoc.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = doc;
doc.paste();
var refLayer = doc.activeLayer;
refLayer.name = "00 一比一参考底图 / pixel-perfect visible base";
refLayer.move(doc, ElementPlacement.PLACEATEND);

buildEditableApproximation();

var note = group("99 使用说明");
text("note", "打开 PSD 默认显示 1:1 参考底图，视觉与原图一致。需要编辑时开启“01 可编辑矢量重建层”，其中包含按区域拆分的形状层与文字层。", 278, 1010, 13, "#46617F", note, false);
note.visible = false;

var psdOptions = new PhotoshopSaveOptions();
psdOptions.layers = true;
psdOptions.alphaChannels = true;
psdOptions.embedColorProfile = true;
doc.saveAs(new File(PSD_PATH), psdOptions, true, Extension.LOWERCASE);

var pngOptions = new PNGSaveOptions();
doc.saveAs(new File(PNG_PATH), pngOptions, true, Extension.LOWERCASE);
doc.close(SaveOptions.DONOTSAVECHANGES);
writeLog("OK");
} catch (err) {
  writeLog("ERROR\nmessage=" + err.message + "\nline=" + err.line + "\nfile=" + err.fileName);
  alert("PSD script failed. See homepage-psd-script-error.log");
}
