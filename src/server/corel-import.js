// Runs via Windows Script Host. Both arguments are temporary paths from server.mjs.
var drawing = null;
var result = 0;
var step = "connect";
try {
    var corel = new ActiveXObject("CorelDRAW.Application");
    step = "open";
    drawing = corel.OpenDocument(WScript.Arguments.Item(0));
    step = "select first page";
    drawing.Pages.Item(1).Activate();
    step = "prepare SVG";
    // CorelDRAW SDK: cdrSVG = 1345, cdrCurrentPage = 1.
    var options = corel.CreateStructExportOptions();
    var palette = corel.CreateStructPaletteOptions();
    var filter = drawing.ExportEx(WScript.Arguments.Item(1), 1345, 1, options, palette);
    step = "configure SVG";
    filter.TextAsCurves = true;
    filter.BmpExportType = 2;
    filter.EmbedImages = true;
    step = "write SVG";
    filter.Finish();
} catch (error) {
    WScript.StdErr.WriteLine(step + ": " + (error.description || error.message));
    result = 1;
} finally {
    if (drawing) drawing.Close();
}
WScript.Quit(result);
