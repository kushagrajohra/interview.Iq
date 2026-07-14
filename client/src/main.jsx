import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom' 
import { Provider } from 'react-redux'
import store from './redux/store.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <BrowserRouter>
    <Provider store={store}>
    <App />
    </Provider>
    </BrowserRouter>
  </StrictMode>,
)

// tumhara browser bas index.html start karta h ab usme woh root div h woh show kar re ab usme browser ko kya dikhana h div me daal do 
// ab kya dalna h woh spearate file me rkha h i.e app.jsx 
// or main.jsx me hum kuch feature add kar re so that tumhare react ke codes ko html me convert kare 
// browser ke features add karna h woh karte h main .jsx me ab tum bas react ke codes likho woh apne aap yeh features se browser smjh lega
// toh yaha humne App diya h browser ko ki yeh app btayega ki web page me kya dalna h





// need of redux
// we often need to share data between 2 or more independent pages so we have 2 options 2 share data 
// first is PROPS means passing data from a parent component to a child component 
// second is redux where we store data globally and web pages can access it using provider 
// whenver the data present in react global changes all the web pages thta are using that data needs to reload so we cant use redux everywhere else we have to multiple reload and it will lag your web pag e
//  

// this is the main jsx file from here the browser send control from a html file to this js file now this file will handle what we want to show at a web page 
// you are using react code to manipulate your web page but the browser only undertsnd HTML and CSS so whatever code you write it needs to change in thta 
// for that we use react-dom(react document object model)
// now tum let say yaha se files bhejoge web page me toh woh jayegi or browser usko directly show kar dega in messy way but we need styling so our web page looks good so what we do we add an css 
// here we import ./index.css now our bundler(i.e  vite) add this css file with this js file (main.jsx) 
// in these index.css file you do styling for this main.jsx file we are using tailwind now tailwind handes the css
// now tailwind add css for all files and addin global stylesheet
// app.jsx import is needed to import all the pages like pricing , etc 


// browseRouter 
// why needed -> in old times when a user hit any link to move to web page the browser delete the current web page and now send a request to server to send the page which you have click
// eg you click /profile and currently you are at /home route now browser destroy current home page and you again can seee the entire white screen means nothing is on screen now an reuqest goes to seerver and it send an html file for /profile and when it comes it again build the entire web page and you cansee this 
// now we dont want to reload this web page so we change the compoentnt on web page while staying on the same page means we stayed on same /home page and on this same page we change the components and make it like /profile
// but during these your broswer address bar (url write portion) stays the same means even though you go to /profile your browser remaing in /home
// and now if you use this address bar on separate tab  instead of going to /profile you again back to /home 
// to solve this pbm we use BrowseRouter
// what it does -> it does not let browser to send request to server it change the address bar on its own and now it tell the /profile to send the html web page and now browser rcve it and change the web apge 
//. // so here no reload happend bcz you are just changing the components on web page (you can see this on your project after clicking start interview button that a white page does not come )
//  and on back button broswer see the history and put the url on address bar and it try to reload and go back to /home but broswerRouter checks url changes does not let reload and again without reloading change same page to made like /home 

// react-redux
// redux is state mangament tool and provide a way to share data from global cloud
// but web pages cannot directly access the data from global storage 
// for that this provider is access this helps to access react redux data 

// ./redux/store.js
// this is the global file where the data is saved 

 //document.getElementById('root') this is a std js function to access html ele by id 
 // we use react to change the web page but where so we need to tell where in web page
 // we have made a empty div whose id is root and we insert all the component inside this div so we need to access this


 // createRoot(document.getElementById('root')) ab createRoor()
 // this is used to add some special feature inside that root div 
 // features so that browser can do concurrency instead of doing serially task and 
 ///.  like browser can prioritise the task 
 //. like browser can build new pages behind the screen while showing the odl scrren and when new web page formed it swap instantly so transition looks smooth

// createRoot(document.getElementById('root')).render()
// .render() means 


{/* <StrictMode>
      <BrowserRouter>
    <Provider store={store}>
    <App />
    </Provider>
    </BrowserRouter>
  </StrictMode>, 
  
  this are the tools we added in our root div 
  andar wale ko bahr walo ke features mile h 
  eg app is inside provide means app can use the provide feature and accesss data from global
  //.. app is also inside browserouter means on your app you can use BrowseRouter features
  
  
  */}



























// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import { BrowserRouter } from 'react-router-dom'
// import { Provider } from 'react-redux'
// import store from './redux/store.js'
// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <BrowserRouter>
//     <Provider store={store}>
//     <App />
//     </Provider>
//     </BrowserRouter>
//   </StrictMode>,
// )
