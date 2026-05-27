import http from 'k6/http'
import {check, group, sleep} from 'k6'
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

const BASE_URL='https://rahulshettyacademy.com'
const imageFile=open('./Screenshot 2023-07-02 171842.png','b')

export const options=
{

  cloud: {
    projectID: 7617518,
    name: 'E2ELoadTest'
  } ,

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
            'check token present' : function(res){return res.body.includes('token')},
            'check token valid' : function(res){return res.json('token').length>4},

        }
       )
       
       if(userLogged)   
        {
           authToken = loginResponse.json('token')
           userId = loginResponse.json('userId')
           console.log(`user login successfully,${USER_EMAIL}`)
        } 
        else
        {
            console.log(`user login failed, ${loginResponse.status} - ${loginResponse.body}`)
        }

    })

    group('Create Product', function()

   {

    const createOrderPayload=
        {
            productName: 'qwerty',
            productAddedBy: userId,
            productCategory: 'fashion',
            productSubCategory: 'shirts',
            productPrice: '11500',
            productDescription: 'Addias Originals',
            productFor: 'women',
            productImage: http.file(imageFile, 'image.png', 'image/png')
        }


           const createOrderHeaderData= {
            'Authorization' : authToken
        }
    
           
           const createProductResponse=http.post(`${BASE_URL}/api/ecom/product/add-product`,createOrderPayload,{headers: createOrderHeaderData})
           let productCreated=check(createProductResponse,
            {
                'create order check status 201' : function(res){return res.status===201},
                'check product create message' : function(res){return res.json('message')==='Product Added Successfully'},
    
            })

            if(productCreated)
            {
                productId=createProductResponse.json('productId')
                console.log('order created successfully '+createProductResponse.body)
            }

            else
            {
               console.log('order creation failed '+createProductResponse.body)
            }
           
           
          
    
    })

    group('Place Order', function()

    {

    const placeOrderPayload=
        {
             "orders":[
            {
             "country": "India", 
             "productOrderedId": "690b98bbf669d6cb0a4483b0"
            }] 
        }


           const placeOrderHeaderData= {
            'Content-Type' : 'application/json',
            'Authorization' : authToken
        }
    
           
           const placeOrderResponse=http.post(`${BASE_URL}/api/ecom/order/create-order`,JSON.stringify(placeOrderPayload),
           {headers: placeOrderHeaderData})

           let orderPlaced=check(placeOrderResponse,
            {
                'place order check status 201' : function(res){return res.status===201},
                'check order place message' : function(res){return res.json('message')==='Order Placed Successfully'},
    
            })

            if(orderPlaced)
            {
                orderId=placeOrderResponse.json('orders.0')
                console.log('order placed successfully '+placeOrderResponse.body + orderId)
            }

            else
            {
               console.log('order placed failed '+placeOrderResponse.body)
            }
           
        sleep(2)
          
    
    })

    // group('View Order', function()

    // {

    //     const viewOrderHeaderData= {
    //         'Authorization' : authToken
    //     }

    //     const queryParams ={
    //         id : orderId
    //     }
    
           
    //        const viewOrderResponse=http.get(`${BASE_URL}/api/ecom/order/get-orders-details`,
    //        {headers: viewOrderHeaderData,
    //         params: queryParams
    //        })

    //        let orderViewed=check(viewOrderResponse,
    //         {
    //             'order view check status 200' : function(res){return res.status===200},
    //             //'check order place message' : function(res){return res.json('message')==='Order Placed Successfully'},
    
    //         })

    //         if(orderViewed)
    //         {
    //             //orderId=placeOrderResponse.json('orders[0]')
    //             console.log('order viewed successfully '+viewOrderResponse.body)
    //         }

    //         else
    //         {
    //            console.log('order viewed failed '+viewOrderResponse.body)
    //         }
           
           
          
    
    // })

   
    
}