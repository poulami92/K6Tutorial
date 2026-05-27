import http from 'k6/http'
import {check, group, sleep} from 'k6'
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

const BASE_URL='https://rahulshettyacademy.com'

export const options=
{
   stages :
    [
        {duration : '2s' , target : 2},
        {duration : '5s' , target : 5},
        {duration : '3s' , target : 0}
    ],

    thresholds :
    {
        'http_req_duration' : ['p(95)<350'],
        'http_req_failed' : ['rate<0.5'],
        'checks' : ['rate>0.9']
    }

}

export default function()
{
    const FIRST_NAME=randomString(8)
    const USER_EMAIL=randomString(5)+'@gmail.com'

    const registerPayload={    
           
    "firstName": FIRST_NAME,
    "lastName": "Datta",
    "userEmail": USER_EMAIL,
    "userRole": "customer",
    "occupation": "",
    "gender": "",
    "userMobile": "9933095722",
    "userPassword": "Kolkata@1",
    "confirmPassword": "Kolkata@1",
    "required": true

    }

    const loginPayload={    
           
     "userEmail": USER_EMAIL,
     "userPassword": "Kolkata@1"

    }
    
    const headerData= {
        'Content-Type' : 'application/json'

    }  

    group('User registration', function()
    {
       let registered=false 
       const regResponse= http.post(`${BASE_URL}/api/ecom/auth/register`,JSON.stringify(registerPayload), {headers: headerData})
    
    //return true if all validations under check() pass, else return false if any validation false

    
        registered=check(regResponse,
            {
                'register check status 200' : function(res){return res.status===200}
            }
        )

    if(!registered)   
        {
            console.error(`User registration failed : ${regResponse.status} - ${regResponse.body}`)
        } 

    sleep(1)

    })


    group('User Login', function()
    {
       let userLogged=false
       const loginResponse=http.post(`${BASE_URL}/api/ecom/auth/login`,JSON.stringify(loginPayload),{headers: headerData})
       userLogged=check(loginResponse,
        {
            'login check status 200' : function(res){return res.status===200},
            'check token present' : function(res){return res.body.includes('token')},
            'check token valid' : function(res){return res.json('token').length>4},

        }
       )
       
       if(userLogged)   
        {
           let authToken = loginResponse.json('token')
           console.log(`user login successfully,${FIRST_NAME}`)
        } 
        else
        {
            console.log(`user login failed, ${loginResponse.status} - ${loginResponse.body}`)
        }

    })

   
    
}