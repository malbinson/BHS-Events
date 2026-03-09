function doGet(e) {  

  if(e.parameter.pageView == "list")
  {  
    return HtmlService.createTemplateFromFile('listView.html').evaluate()
      .setTitle('List View')
      .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  }    

  else if(e.parameter.pageView == "item")
  {  
    if(e.parameter.eventid != null) {
      return HtmlService.createTemplateFromFile('itemView.html').evaluate()
        .setTitle('Item View')
        .setSandboxMode(HtmlService.SandboxMode.IFRAME);
    }
    else {
      return HtmlService.createHtmlOutputFromFile('errorView.html')
        .setSandboxMode(HtmlService.SandboxMode.IFRAME);
    }
  }     
  else
  {
    return HtmlService.createTemplateFromFile('listView.html').evaluate()
      .setTitle('List View')
      .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  }
}

function getScriptUrl() {
  var url = ScriptApp.getService().getUrl();
  return url;
}

function getCurrentUser() {
  return Session.getActiveUser();
}

function getList(params) 
{
  colNames("app");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var userEmail = Session.getActiveUser();
  var filter = params.filter;
  sort = params.sort;
  var dataSet = getListObjectForUser(userEmail,filter,ss);
  return dataSet;   
}

function getEventDetail(params) 
{
  colNames("app");
  var eventid = params.eventid;
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var s = getEventObjectFromId(eventid,ss);
  return s;
}

function approveEventItem(params) 
{
  var currentUser = Session.getActiveUser();
  return eventApproved(params.eventid,currentUser.getEmail());
}

function rejectEventItem(params) 
{
  var currentUser = Session.getActiveUser();
  return eventRejected(params.eventid,currentUser.getEmail());
}

function rejectEventList(eventId) 
{
  var currentUser = Session.getActiveUser();
  return eventRejected(eventId,currentUser.getEmail());
}

function approveEventList(eventId) 
{
  var currentUser = Session.getActiveUser();
  return eventApproved(eventId,currentUser.getEmail());
}
