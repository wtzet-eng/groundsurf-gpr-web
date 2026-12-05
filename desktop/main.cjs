'use strict';
const {app,BrowserWindow,dialog,shell,session}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
app.setName('GroundSurf GPR Processing');
const allowed=new Set(['https://groundsurf.net/start/','https://studio.groundsurf.net/']);
const local=pathToFileURL(path.join(__dirname,'GroundSurf-GPR.html')).href;
let win,closing=false;
app.whenReady().then(()=>{
 const ses=session.fromPartition('persist:groundsurf-gpr');
 ses.setPermissionRequestHandler((_w,_permission,callback)=>callback(false));
 ses.setPermissionCheckHandler(()=>false);
 ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
 win=new BrowserWindow({title:'GroundSurf GPR Processing',width:1440,height:950,minWidth:760,minHeight:540,backgroundColor:'#212121',autoHideMenuBar:true,icon:path.join(__dirname,'favicon.svg'),webPreferences:{session:ses,sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,devTools:false,webviewTag:false,allowRunningInsecureContent:false}});
 win.removeMenu();
 win.webContents.setWindowOpenHandler(({url})=>{if(allowed.has(url))shell.openExternal(url).catch(()=>{});return {action:'deny'}});
 win.webContents.on('will-navigate',(e,url)=>{e.preventDefault();if(allowed.has(url))shell.openExternal(url).catch(()=>{})});
 win.webContents.on('will-redirect',e=>e.preventDefault());
 win.webContents.on('will-attach-webview',e=>e.preventDefault());
 ses.on('will-download',(event,item,contents)=>{
  if(contents!==win.webContents||!item.getURL().startsWith('blob:')){event.preventDefault();return}
  const basename=path.basename(item.getFilename());
  if(!/\.(sgy|csv|json)$/i.test(basename)){event.preventDefault();return}
  item.setSaveDialogOptions({title:'Save GPR result',defaultPath:path.join(app.getPath('downloads'),basename),properties:['showOverwriteConfirmation']});
  item.once('done',(_event,state)=>{if(state==='interrupted')dialog.showErrorBox('Save failed','The result could not be saved. Try another local folder.')});
 });
 win.on('close',e=>{
  if(closing)return;
  e.preventDefault();
  const result=dialog.showMessageBoxSync(win,{type:'question',title:'Close GroundSurf GPR Processing?',message:'Close GroundSurf GPR Processing?',detail:'Unsaved previews, picks and survey lines will be lost. Save the results and review files first.',buttons:['Keep working','Close'],defaultId:0,cancelId:0});
  if(result===1){closing=true;win.close()}
 });
 win.loadURL(local).catch(e=>{dialog.showErrorBox('Startup failed',e.message);app.exit(1)});
});
app.on('window-all-closed',()=>app.quit());
