# AppCap.ai - WebApp

## Description
This is the frontend web application for AppCap.ai built using React.

## Setup Instructions

### Install dependencies
npm install

### Run project
npm start

## Build for production
npm run build



# Process to upload on live
- .env file change
- Package.json chnage - "homepage": "/staging",   to  "homepage": "/",
- App.js chanage - <BrowserRouter basename="/staging">   to  <BrowserRouter basename="/">
- prerender change - const PROD_ORIGIN = "https://appcap.ai/staging"; to const PROD_ORIGIN = "https://appcap.ai";
- ApiUrl.js me BaseUrl update krna