/*
1.ValidATE REQUESt
2.validate idempotent key
3.check accout status
4.Drive sender balance from ledger
5.create transaction(pending)
6.Cretae dabit ledger entry
7.create ledger credit entry
8.mark transaction completed
9.commit mongodb session
10.send email notification

*/

const express = require("express");
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const transactionModel = require("../models/transaction.model");
const emailService = require("../services/email.service");
const mongoose = require("mongoose")


async function createTransaction(req,res){
    /*
    1.validate request
     */
const {fromAccount,toAccount,amount,idempotencyKey} =req.body;
  
   if(!fromAccount||!toAccount||!amount||!idempotencyKey){
   return res.status(400).json({
        message : "FromaAccount ToAccount,ammount,IdempotancyKey are required "
    })
   }
   const fromUserAccount = await accountModel.findOne({
    _id:fromAccount,
   })
   const toUserAccount = await accountModel.findOne({
    _id :toAccount
   })
   if(!fromAccount ||!toAccount){
    return res.status(400).json({
        message:"Invalid fromAccount or toAccount"
    })
   }
   /*
2.Validate idempotancy key
*/
const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey :idempotencyKey
})
if(isTransactionAlreadyExists){
    if(isTransactionAlreadyExists.status==="COMPLETED"){
    return  res.status(200).json({
        message : "Transaction already processed",
        transaction : isTransactionAlreadyExists
      })  
    }
     if(isTransactionAlreadyExists.status==="PENDING"){
    return  res.status(200).json({
        message : "Transaction still processed", 
        
      })  
    }
     if(isTransactionAlreadyExists.status==="FAILED"){
    return  res.status(200).json({
        message : "Transaction processing failed please retry",
         
      })  
    }
     if(isTransactionAlreadyExists.status==="REVERSED"){
    return  res.status(500).json({
        message : "Transaction was reversed please retry",
        
    })  
    }
}

/*
check account status
 */
if(fromUserAccount.status !=="ACTIVE"|| toUserAccount.status !=="ACTIVE"){
    return res.status(400).json({
        message : "Both Account must be active to process the transaction"
    })
}

/*
Check senter have proper balance or not
 */
const balance = await fromUserAccount.getBalance()
if(balance<amount){
return res.status(400).json({
    message : `Insufficient balance.Current balance is${balance}.Requested amount is ${amount}`
 })
}
let transaction;
try{
// 5.Create transaction
 const session  = await mongoose.startSession()
 session.startTransaction()

  transaction = (await transactionModel.create([{
    fromAccount : fromUserAccount._id,
    toAccount,
    amount,
    idempotencyKey,
    status:"PENDING"
 }],{session}))[ 0 ]

 const dabitLedgerEntry = await ledgerModel.create( [{
    account:fromAccount,
    amount : amount,
    transaction : transaction._id,
    type:"DEBIT"
 } ],{session})

 await(()=>{
    return new Promise((resolve)=>setTimeout(resolve,15*1000))
 })()

   
 const creditLedgerEntry = await ledgerModel.create( [{
    account : toAccount,
    amount :amount,
    transaction : transaction._id,
    type :"CREDIT"
 } ],{session})

 await transactionModel.findOneAndUpdate(
    {_id: transaction._id},
    { status : "COMPLETED"},
    {session}
 )

await session.commitTransaction()
session.endSession()

} catch(error){
    return res.status(400).json({
        message : "Transaction is Pending due to some issue, please try after some time"
    })
}
// SEND EMAIL NOTIFICATION
 
await emailService.sendTransactionEmail(req.user.email,req.user.name,amount,toAccount)
return res.status(201).json({
    message : "Transaction completed succesfully",
    transaction : transaction
})

}

//  creating first payment from system account to toAccount 

async function createInitialFundsTransaction(req,res){
    const {toAccount,amount,idempotencyKey} = req.body

     
     if(!toAccount || !amount || !idempotencyKey ){
        return res.status(400).json({
            message : "toAccount,amount and idempotencyKey are required"
        })
     }

     const toUserAccount = await accountModel.findOne({
        _id:toAccount,
     })

     if(!toUserAccount){
        return res.status(400).json({
            message : "Invalid toAccount"
        })

}

 const fromUserAccount = await accountModel.findOne({
     isSystem : true,
    
    })
    if(!fromUserAccount){
      return res.status(404).json({
        message : "System user account not found"
      })  
    }

//   create trnsaction pending


    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status :"PENDING"

    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount :amount,
        transaction : transaction._id,
        type :"DEBIT"
    }],{session})
   
    const creditLedgerEntry = await ledgerModel.create([{
        account : toAccount,
        amount : amount,
        transaction:transaction._id,
        type : "CREDIT"
    }],{session})

    transaction.status  = "COMPLETED"

    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message:"Initial funds transaction completed succesfully",
        transaction : transaction
    })

}

// 

module.exports={
    createTransaction,
    createInitialFundsTransaction
}


