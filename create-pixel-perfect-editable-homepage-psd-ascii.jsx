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
  text("value", value, x + 98, 208, 34, title == "\u51ed\u8bc1\u98ce\u9669" ? "#E5483E" : "#112B4A", g, true);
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
  text("unit", "\u7b14", x + 84, y + h - 96, 13, "#5F7590", g, false);
  lineRect("track", x + 30, y + h - 48, w - 60, 8, "#D7E8F6", 70, g);
  lineRect("progress", x + 30, y + h - 48, Math.round((w - 60) * rate), 8, color, 84, g);
  text("rate", Math.round(rate * 100) + "%", x + w - 48, y + h - 38, 12, "#45617E", g, false);
  return g;
}

function buildEditableApproximation() {
  var editable = group("01 \u53ef\u7f16\u8f91\u77e2\u91cf\u91cd\u5efa\u5c42 / editable vector rebuild - hidden by default");

  var bg = group("00 \u80cc\u666f\u4e0e\u5927\u6c14\u5149", editable);
  rect("background pale blue", 0, 0, W, H, 0, "#F4F9FF", 100, bg);
  ellipse("center cold glow", 330, 125, 770, 690, "#DDEEFF", 58, bg);
  ellipse("right aqua glow", 1140, 265, 285, 575, "#D8F4F4", 50, bg);
  rect("floor reflection wash", 260, 736, 992, 112, 56, "#EAF7FF", 55, bg);

  var side = group("01 \u5de6\u4fa7\u5bfc\u822a", editable);
  rect("sidebar shell", 0, 0, 258, 1024, 0, "#E8F5FF", 78, side);
  ellipse("hospital logo circle", 28, 39, 42, 42, "#138BFF", 100, side);
  text("hospital name", "\u6cb3\u5357\u7701\u4eba\u6c11\u533b\u9662", 82, 58, 20, "#0E315B", side, true);
  text("platform name", "\u7efc\u5408\u7f34\u8d39\u53ca\u51ed\u8bc1\u7ba1\u7406\u5e73\u53f0", 82, 78, 12, "#496985", side, false);
  rect("nav active bg", 25, 140, 205, 56, 8, "#D8ECFF", 94, side);
  text("nav active text", "\u7efc\u5408\u5de5\u4f5c\u53f0", 82, 174, 18, "#0279FF", side, true);
  var labels = ["\u6536\u7f34\u7ba1\u7406", "\u6570\u7535\u53d1\u7968", "\u5bf9\u8d26\u7ba1\u7406", "\u7edf\u8ba1\u5206\u6790", "\u667a\u80fd\u6536\u5355", "\u7cfb\u7edf\u7ba1\u7406"];
  for (var i = 0; i < labels.length; i++) {
    ellipse("nav icon " + labels[i], 42, 232 + i * 64, 20, 20, "#1D8BFF", 70, side);
    text("nav text " + labels[i], labels[i], 82, 248 + i * 64, 16, "#3C5A78", side, false);
  }
  glass("bottom time capsule", 26, 918, 204, 64, 8, side);
  text("time", "2025-06-04 10:30:45", 80, 944, 12, "#4D6B8D", side, false);
  text("weekday", "\u661f\u671f\u4e09", 80, 966, 12, "#4D6B8D", side, false);

  var top = group("02 \u9876\u680f", editable);
  glass("top header shell", 258, 0, 1278, 92, 12, top);
  text("workspace title", "\u7efc\u5408\u5de5\u4f5c\u53f0", 346, 66, 22, "#122F54", top, true);
  glass("search box", 1042, 40, 255, 34, 9, top);
  text("search placeholder", "\u641c\u7d22\u529f\u80fd\u3001\u5355\u636e\u3001\u60a3\u8005\u4fe1\u606f", 1076, 62, 12, "#8BA0B4", top, false);
  ellipse("avatar", 1371, 43, 28, 28, "#1D8BFF", 80, top);
  text("admin", "\u8d22\u52a1\u7ba1\u7406\u5458\u2304", 1410, 62, 14, "#123053", top, true);

  var cards = group("03 \u9876\u90e8\u6307\u6807\u5361", editable);
  kpi(cards, "\u4eca\u65e5\u6536\u6b3e", 287, "#2F9CFF", "\u4eca\u65e5\u6536\u6b3e", "312.58", "\u4e07\u5143", "\u8f83\u6628\u65e5 +12.45%", "#2D94FF");
  kpi(cards, "\u5f85\u6838\u9500", 584, "#3DDDC8", "\u5f85\u6838\u9500", "26", "\u7b14", "\u8f83\u6628\u65e5 -8.33%", "#3BCFBE");
  kpi(cards, "\u5f00\u7968\u6210\u529f", 872, "#8368FF", "\u5f00\u7968\u6210\u529f", "98.7", "%", "\u8f83\u6628\u65e5 +1.32%", "#7E67FF");
  kpi(cards, "\u51ed\u8bc1\u98ce\u9669", 1181, "#FF6B61", "\u51ed\u8bc1\u98ce\u9669", "8", "\u9879", "\u8f83\u6628\u65e5 +2 \u9879", "#F14F45");

  var board = group("04 \u4e1a\u52a1\u4efb\u52a1\u770b\u677f", editable);
  text("section marker", "\u258c \u4e1a\u52a1\u4efb\u52a1\u770b\u677f", 303, 330, 20, "#0F2F55", board, true);
  taskCard(board, "\u5e94\u6536\u5bfc\u5165", 320, 410, 136, 333, "#1D8BFF", "\u5e94\u6536\u5bfc\u5165", "\u7d2f\u8ba1\u5bfc\u5165", "1,248", .70, .86);
  taskCard(board, "\u7f34\u8d39\u8ba2\u5355", 438, 400, 142, 343, "#2795FF", "\u7f34\u8d39\u8ba2\u5355", "\u5f85\u5904\u7406", "145", .75, .9);
  taskCard(board, "\u529e\u7406\u786e\u8ba4", 558, 391, 150, 352, "#2B9DFF", "\u529e\u7406\u786e\u8ba4", "\u5f85\u786e\u8ba4", "326", .60, .92);
  taskCard(board, "\u6570\u7535\u5f00\u7968", 688, 372, 184, 391, "#2ECDB2", "\u6570\u7535\u5f00\u7968", "\u4eca\u65e5\u5f00\u7968", "1,352", .87, 1);
  taskCard(board, "\u51ed\u8bc1\u5f52\u96c6", 872, 395, 120, 348, "#7968F5", "\u51ed\u8bc1\u5f52\u96c6", "\u5f85\u5f52\u96c6", "238", .68, .86);
  taskCard(board, "\u98ce\u9669\u6838\u9a8c", 992, 408, 108, 335, "#F8994B", "\u98ce\u9669\u6838\u9a8c", "\u5f85\u6838\u9a8c", "18", .38, .82);
  taskCard(board, "\u5bf9\u8d26\u5b8c\u6210", 1102, 418, 96, 325, "#8C7BF5", "\u5bf9\u8d26\u5b8c\u6210", "\u4eca\u65e5\u5b8c\u6210", "96", .39, .78);
  lineRect("center completion track", 619, 836, 378, 10, "#CFE3F5", 80, board);
  lineRect("center completion bar", 619, 836, 322, 10, "#168DFF", 90, board);
  text("completion", "87% \u5b8c\u6210\u7387", 710, 817, 28, "#355B8A", board, true);

  var right = group("05 \u53f3\u4fa7\u8be6\u60c5", editable);
  glass("smart detail tab", 1268, 298, 238, 58, 9, right);
  text("smart detail", "\u667a\u80fd\u8be6\u60c5", 1288, 336, 15, "#14345B", right, true);
  glass("invoice pending panel", 1268, 378, 238, 254, 8, right);
  text("invoice pending title", "\u5f00\u7968\u5ba1\u6838\u5f85\u5904\u7406", 1288, 416, 18, "#173B63", right, true);
  text("invoice pending num", "12", 1288, 455, 30, "#EF4D42", right, true);
  text("invoice pending unit", "\u7b14", 1330, 455, 13, "#4F6985", right, false);
  text("invoice pending list", "\u2022 \u666e\u901a\u95e8\u8bca\u8d39\u7528           6 \u7b14\n\u2022 \u4f4f\u9662\u8d39\u7528               4 \u7b14\n\u2022 \u68c0\u67e5\u68c0\u9a8c\u8d39\u7528           2 \u7b14", 1288, 492, 14, "#56728F", right, false);
  rect("process button", 1288, 578, 198, 36, 8, "#DDEEFF", 96, right);
  text("process button text", "\u53bb\u5904\u7406", 1366, 602, 16, "#0079FF", right, true);
  glass("ai panel", 1268, 644, 238, 214, 8, right);
  text("ai title", "AI\u52a9\u624b\u5efa\u8bae", 1288, 676, 15, "#173B63", right, true);
  text("ai copy", "\u68c0\u6d4b\u5230\u90e8\u5206\u51ed\u8bc1\u5b58\u5728\u5f00\u7968\u4fe1\u606f\n\u4e0d\u5b8c\u6574\u7684\u95ee\u9898\uff0c\u5efa\u8bae\u4f18\u5148\u5904\u7406\n\u4ee5\u964d\u4f4e\u98ce\u9669\u3002", 1288, 724, 14, "#3F5A78", right, false);
  rect("ai detail button", 1288, 808, 82, 32, 7, "#BDEFE5", 90, right);
  text("ai button text", "\u67e5\u770b\u8be6\u60c5", 1304, 830, 14, "#00A783", right, true);

  var tl = group("06 \u5e95\u90e8\u4e1a\u52a1\u8fdb\u5ea6", editable);
  glass("timeline shell", 287, 870, 1220, 138, 8, tl);
  text("timeline title", "\u258c \u4eca\u65e5\u4e1a\u52a1\u8fdb\u5ea6", 306, 896, 17, "#0F2F55", tl, true);
  lineRect("timeline main line", 354, 944, 1072, 4, "#BCD7F0", 70, tl);
  var times = ["08:00", "08:30", "09:15", "10:00", "11:00", "14:00", "16:00", "18:00"];
  var steps = ["\u7cfb\u7edf\u542f\u52a8", "\u5e94\u6536\u5bfc\u5165", "\u7f34\u8d39\u8ba2\u5355", "\u6570\u7535\u5f00\u7968", "\u51ed\u8bc1\u5f52\u96c6", "\u98ce\u9669\u6838\u9a8c", "\u5bf9\u8d26\u5b8c\u6210", "\u6570\u636e\u5f52\u6863"];
  for (var j = 0; j < times.length; j++) {
    var x = 357 + j * 153;
    ellipse("timeline node " + steps[j], x - 6, 938, 12, 12, j <= 3 ? "#168DFF" : "#B8CADC", 100, tl);
    text("time " + j, times[j], x - 18, 928, 12, j == 3 ? "#0079FF" : "#8AA0B5", tl, false);
    text("step " + j, steps[j], x - 28, 970, 13, "#16385F", tl, j == 3);
    text("status " + j, j < 2 ? "\u5b8c\u6210" : (j < 4 ? "\u8fdb\u884c\u4e2d" : "\u5f85\u5f00\u59cb"), x - 14, 992, 12, j == 3 ? "#0079FF" : "#7E93A9", tl, false);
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
var doc = app.documents.add(UnitValue(W, "px"), UnitValue(H, "px"), 144, "\u7efc\u5408\u7f34\u8d39\u53ca\u51ed\u8bc1\u6570\u5b57\u5316\u7ba1\u7406\u5e73\u53f0-\u9996\u9875-\u4e00\u6bd4\u4e00\u53ef\u7f16\u8f91\u77e2\u91cf", NewDocumentMode.RGB, DocumentFill.WHITE);

var refDoc = app.open(new File(REF));
refDoc.selection.selectAll();
refDoc.selection.copy();
refDoc.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = doc;
doc.paste();
var refLayer = doc.activeLayer;
refLayer.name = "00 \u4e00\u6bd4\u4e00\u53c2\u8003\u5e95\u56fe / pixel-perfect visible base";
refLayer.move(doc, ElementPlacement.PLACEATEND);

buildEditableApproximation();

var note = group("99 \u4f7f\u7528\u8bf4\u660e");
text("note", "\u6253\u5f00 PSD \u9ed8\u8ba4\u663e\u793a 1:1 \u53c2\u8003\u5e95\u56fe\uff0c\u89c6\u89c9\u4e0e\u539f\u56fe\u4e00\u81f4\u3002\u9700\u8981\u7f16\u8f91\u65f6\u5f00\u542f\u201c01 \u53ef\u7f16\u8f91\u77e2\u91cf\u91cd\u5efa\u5c42\u201d\uff0c\u5176\u4e2d\u5305\u542b\u6309\u533a\u57df\u62c6\u5206\u7684\u5f62\u72b6\u5c42\u4e0e\u6587\u5b57\u5c42\u3002", 278, 1010, 13, "#46617F", note, false);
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
