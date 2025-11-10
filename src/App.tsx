import React from 'react';
import logo from './logo.svg';
import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import "bootstrap-icons/font/bootstrap-icons.css";
import Login from './Component1/Login';
import Signup from './Component1/Signup';

import RequireUser from './Component2/RequireUser';
import Mypage from './Component1/Mypage';
import ForceIntro from './Component2/ForceIntro';
import Confirm, { ConfirmEmail } from './Component1/Confirm';
import CreateContext from './Component2/CreateContext';
import ChatPage from './Component1/ChatPage';
import SetPass from './Component1/SetPass';
import Missing from './Component2/Missing'
import Setting from './Component1/Setting';
function App() {
  return (
    <div className="App">
      <CreateContext>
        <Routes>
          <Route path="/">
            <Route index path="/signin" element={<Login/>}></Route>
            <Route path="" element={<ForceIntro/>}/>
            <Route  path="/signup" element={<Signup/>}></Route>
            <Route path="/confirm" element={<Confirm context={''}/>}/>
            <Route path="/email_confirm" element={<ConfirmEmail/>}> </Route>
            <Route path="/set_pass" element={<SetPass/>}></Route>
            <Route element={<RequireUser/>}>
              <Route path="mypage" element={<Mypage/>} ></Route>
              <Route path="mychat/*" element={<ChatPage/>}></Route>
              <Route path="setting" element={<Setting/>}> </Route>
            </Route>
            <Route path="*" element={<Missing/>}> </Route>
          </Route>
        </Routes>
      </CreateContext>
    </div>
  );
}

export default App;
