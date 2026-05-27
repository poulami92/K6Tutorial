import http from 'k6/http'
import {check, group, sleep} from 'k6'
import {Counter} from 'k6/metrics'
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

const BASE_URL='https://rahulshettyacademy.com'
const imageFile=open('C:\\Users\\MSUSERSL123\\OneDrive\\Pictures\\Screenshots\\Screenshot 2023-07-02 171842.png','b')
const authLoginCount=new Counter('authLogin_Count')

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
        'checks' : ['rate>0.9'],
        'authLogin_Count' : ['count>6']
    }
}

export default function()
{
    const FIRST_NAME=randomString(8)
    const USER_EMAIL=randomString(5)+'@gmail.com'

    let authToken
    let userId
    let productId
    let orderId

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

        }
       )
       
       if(userLogged)   
        {
           authLoginCount.add(1) 
           console.log(`user login successfully,${USER_EMAIL}`)
        } 
        else
        {
            authLoginCount.add(0)
            console.log(`user login failed, ${loginResponse.status} - ${loginResponse.body}`)
        }

    })

}