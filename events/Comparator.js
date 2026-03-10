function textComparator(a,b){
    a = a[sort];
    b = b[sort];
    if (a === b) {
      return 0;
    }
    else {
      return (a < b) ? -1 : 1;
    }    
}

function timeComparator(a,b)
{
  a = new Date('1970/01/01 ' + a[sort]);
  b = new Date('1970/01/01 ' + b[sort]);
  if(a==b)  {
    return 0;
  }  
  else  {
      return a < b ? -1 : 1;
  }
}

function eventDateComparator(a,b)
{
    if (a[sort]==b[sort])  {
      return 0;
    }
    else if (a[sort].toString().indexOf("***") > 0) {
        return 1;
    }
    else if (b[sort].toString().indexOf("***") > 0) {
        return -1;
    }
    else {
      return (a[sort] < b[sort]) ? -1 : 1;
    }
}

function statusComparator(a,b)
{
    var a_start = a[sort].indexOf(":") + 1;
    var a_finish = a[sort].indexOf("days");
    var a_int = parseInt(a[sort].substring(a_start, a_finish).trim());

    var b_start = b[sort].indexOf(":") + 1;
    var b_finish = b[sort].indexOf("days");
    var b_int = parseInt(b[sort].substring(b_start, b_finish).trim());

    return (a_int > b_int) ? 1 : -1;
}
