function createAttachment(data, ss) {

    var sourceDoc = DocumentApp.openById(BLUE_FORM_SOURCE_DOC);
    var targetFolder = DriveApp.getFolderById(BLUE_FORM_FOLDER);
    var date = data[COL_EVENTDATE];
    var year = date.substring(date.length-4,date.length);
    var day = date.substring(date.indexOf(" ")+1,date.indexOf(","));
    var month = months[date.substring(0,date.indexOf(" "))].toString();

    if(day.length==1) {
      day = "0" + day;
    }
    if(month.length==1) {
      month = "0" + month;  
    }

    var driveFile = DriveApp.getFileById(sourceDoc.getId()).makeCopy(year + "-" + month + "-" + day + " - " + data[COL_EVENTNAME], targetFolder);
    var newDoc = DocumentApp.openById(driveFile.getId());    
    var table = newDoc.getBody().getTables()[0];    
    var formattedDate = data[COL_ALLDATES];
    
    //format if a date
    if(typeof formattedDate == "object") {
      formattedDate = data[COL_ALLDATES].toLocaleDateString();
    }
        
    table.getCell(0,1).setText(data[COL_EVENTNAME]);
    table.getCell(1,1).setText(formattedDate);
    table.getCell(2,1).setText(data[COL_STARTTIME] + " to " + data[COL_ENDTIME]);
    table.getCell(3,1).setText(data[COL_CONTACTNAME]);
    table.getCell(4,1).setText(data[COL_CONTACTEMAIL]);
    table.getCell(5,1).setText(data[COL_ADMINNAME]);
    table.getCell(6,1).setText(data[COL_USERNAME]);
    table.getCell(7,1).setText(data[COL_CATEGORY]);
    table.getCell(8,1).setText(data[COL_EVENTDESC]);
    table.getCell(9,1).setText(data[COL_EVENTLOCATION]);
    table.getCell(10,1).setText(data[COL_ITEMSNEEDED]);
    table.getCell(11,1).setText(data[COL_SAFETYOFFICERS]);
    
    
    }


