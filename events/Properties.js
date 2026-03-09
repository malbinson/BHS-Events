function colNames(flag)  {

//MODE = 'development';
MODE = 'production';

if(MODE == 'development') 
{
  APP_URL = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbxUHbFmgipWl9aUk3iYaReSHMPCPXqz9WrC-TM7TB0l/dev';
  APP_URL_LIST = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbxUHbFmgipWl9aUk3iYaReSHMPCPXqz9WrC-TM7TB0l/dev?pageView=list';
  APP_URL_LIST_SORT_STATUS = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbxUHbFmgipWl9aUk3iYaReSHMPCPXqz9WrC-TM7TB0l/dev?pageView=list&sort=32';
  APP_URL_LIST_FILTER_PENDING = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbxUHbFmgipWl9aUk3iYaReSHMPCPXqz9WrC-TM7TB0l/dev?pageView=list&filter=Pending';
}

if(MODE == 'production') 
{
  APP_URL = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbyArekNGYmt9M1HubCOkMmLVLeGeO6rKzfXgb_5TeNo94l-pFHK/exec';
  APP_URL_LIST = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbyArekNGYmt9M1HubCOkMmLVLeGeO6rKzfXgb_5TeNo94l-pFHK/exec?pageView=list';  
  APP_URL_LIST_SORT_STATUS = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbyArekNGYmt9M1HubCOkMmLVLeGeO6rKzfXgb_5TeNo94l-pFHK/exec?pageView=list&sort=32';
  APP_URL_LIST_FILTER_PENDING = 'https://script.google.com/a/macros/berkeley.net/s/AKfycbyArekNGYmt9M1HubCOkMmLVLeGeO6rKzfXgb_5TeNo94l-pFHK/exec?pageView=list&filter=Pending';
}

SPREADSHEET_KEY = '0AkwKchjfIGgldEZacTlzX2Z0Uzd2emNoclFCYk53RlE';
LOGO_IMAGE = 'http://upload.wikimedia.org/wikipedia/en/2/2d/Berkeley_Jacket.png'

COL_TIMESTAMP = 1;	
COL_EVENTDATE = 6;	
COL_STARTTIME = 7;	
COL_ADMINNAME = 11; 	
COL_ENDTIME = 13;
COL_LASTEVENTDAYS = 22;	
COL_LASTEVENTWEEKS = 26;
//COL_LASTEVENTMONTHS = 27;
COL_EVENTID = 28;
COL_EDITURL = 29;
COL_CALENDARURL = 30;
COL_ALLDATES = 31;
COL_STATUS = 32;	

fieldArrayItem = [31,2,3,4,31,7,13,11,12,22,26,16,17,18,19,24,25,1];
fieldArrayList = [2,31,7,13,17,32];
fieldArrayListLabels = ['Event Name','Date(s)','Start','End','Contact','Status'];

RESPONSE_SHEET = 'Form Responses';
ARCHIVE_SHEET = 'Archive';
EVENTS_SHEET = 'Events';
CATEGORIES_SHEET = 'Categories';
VARS_SHEET = "Vars";
ANNOUNCEMENT_SHEET = "Announcements";

STATUS_APPROVED = "Approved";
STATUS_REJECTED = "Rejected";
STATUS_PENDING = "Pending";
STATUS_FORWARDED = "Forwarded";

FILTER_ALL = "All";
FILTER_APPROVED = "Approved";
FILTER_REJECTED = "Rejected";
FILTER_PENDING = "Pending";
FILTER_FORWARDED = "Forwarded";

ROLE_SECRETARY = "secretary"
ROLE_SUPER_ADMIN = "superAdmin"
ROLE_MAINTENANCE = "maintenance"
ROLE_PRINCIPAL_SECRETARY = "principalSecretary"
ROLE_ATHLETICS = "athletics"

LIST_CHAR_LIMIT = 150;
LIMIT_REACHED_TEXT = "Click event detail for all dates.";
NO_ROWS_TEXT = "No Rows Returned - Try a Different Filter";

ERR_MISSING_EVENT="THE EVENT YOU ARE TRYING TO APPROVE NO LONGER EXISTS IN THE DATABASE";

if(flag == "full")
{  
  COL_EVENTNAME = 2;
  COL_EVENTLOCATION = 3;	
  COL_EVENTDESC = 4;	
  COL_CATEGORY = 5;	
  COL_ISREPEATING = 12;	
  COL_USERNAME = 16;
  COL_CONTACTNAME = 17;
  COL_CONTACTEMAIL = 18;
  COL_ITEMSNEEDED = 19;
  COL_ISPUBLIC = 20;
  COL_SAFETYOFFICERS = 24;
  COL_ATTENDEES = 25;
  COL_CATID = 27;	
  COL_FORMRESPONSEID = 33;
  
  COL_EVENT_EVENTID = 11;  
  COL_EVENT_CALENDAREVENTID = 12;
  COL_EVENT_SOURCECALENDARID = 13;
  
  DAYS_UNTIL_REMIND = 7
  DAYS_TO_GET = 60;
  CAL_VIEW_ENDDATE = "21000101";
  
  FORM_ID = '1sNZDnU6TV120aZ0p8H61NMWXHNZvec9uo7UAU0x9Gik';

  //item view labels
  COL_NAMES = [
    ,'Event Entered','Event Name','Event Location','Event Description','Event Category',
    'Event Date','Start Time',,,,
    'Event Admin','Repeating Event?','End Time',,,'Entered By','Contact Name','Contact Email',
    'Items Needed','Publish Event to BHS Website and App?',,
    'Last Event Date - Daily Repeat',,'Safety Officers Required?',
    'Number of Attendees','Last Event Date - Weekly Repeat','Last Event Date - Monthly Repeat',,,,,'Event Date(s)','Status'
  ];

  if(MODE == 'production') 
  {
    PRIVATE_CALENDAR = 'bhscalendar@berkeley.net';
    PUBLIC_CALENDAR = 'berkeley.net_prq0n7762ogpgrca4rsjbu16ko@group.calendar.google.com';
  }
  
  if(MODE == 'development')
  {
    PRIVATE_CALENDAR = "berkeley.net_9a0i54vu33nsg914su5a0v6l84@group.calendar.google.com";
    PUBLIC_CALENDAR = "berkeley.net_2dsh02don32vj8kf8g44k9mu50@group.calendar.google.com";  
  }
    
  BLUE_FORM_SOURCE_DOC = "1JE2JptXWh-mlj6s1Wx-DKD47dPBSt8wGItf4GOv_6w8";
  BLUE_FORM_FOLDER = "0B0wKchjfIGglfjZxT0I2OUY4bXJQd3BNNjJsWGx4dS16X0I2M3hfc0ZYdWVuZVdFSURySTA";
    
  SOURCE_CALENDARS = [
    {calendarId:"q05k1k5ae09qj1rg44ue6mb5oktafpks@import.calendar.google.com", categoryId:"2", categoryName:"Athletics", name:"athletics", sync:true},
    {calendarId:"berkeley.net_hb05oj74ke2ib7s3gc8f02t0dg@group.calendar.google.com", categoryId:"3", categoryName:"College Center", name:"ccc", sync:true},
    {calendarId:"berkeley.net_prq0n7762ogpgrca4rsjbu16ko@group.calendar.google.com", categoryId:"99", categoryName:"Other", name:"bhs - public", sync:true},
    {calendarId:"berkeley.net_vqlghd7rdoout1lf1itk7dtues@group.calendar.google.com", categoryId:"7", categoryName:"Performing Arts", name:"performing arts", sync:true}
  ]

  ERR_INSUFF_CAL_RIGHTS = "Can't write to the calendar.  Check user rights. ";

  }
}
