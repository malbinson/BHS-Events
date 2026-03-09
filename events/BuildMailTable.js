//make it display repeating events correctly
function buildMailTable(dataRow,allDates) {

  if(allDates==null) {
    allDates = dataRow[COL_EVENTDATE];
  }

  var aaa = "<table border='1' cellpadding='5' cellspacing='5'>";
  var aa = "<tr><td colspan='2' align='center'><h1>" + dataRow[COL_EVENTNAME] + "</h1></td></tr>"
  var a = "<tr><td>";
  var b = "</td><td>";
  var c = "</td></tr>";
  var cc = "</table>";
  
  var x = aaa + aa;
  x += a + "Event Contact Name" + b + dataRow[COL_CONTACTNAME] + c;
  x += a + "Event Contact Email" + b + dataRow[COL_CONTACTEMAIL] + c;
  x += a + "Event Location" + b + dataRow[COL_EVENTLOCATION] + c;
  x += a + "Event Description" + b + dataRow[COL_EVENTDESC] + c;
  x += a + "Event Date(s)" + b + allDates + c;
  x += a + "Start Time" + b + dataRow[COL_STARTTIME] + c;
  x += a + "End Time" + b + dataRow[COL_ENDTIME] + c;
  x += a + "Required Items" + b + dataRow[COL_ITEMSNEEDED] + c;
  x += a + "Event Submitted By" + b + dataRow[COL_USERNAME] + c;
  x += cc;
    
  return x;
  
}
