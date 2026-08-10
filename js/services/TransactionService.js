import {mockTransactions,generateMoreTransactions} from '../data/MockData.js';
import {Formatter} from '../utils/formatters.js';
export class TransactionService{
    constructor(){
        this.transactions=[...mockTransactions];
        this.currentPage=1;
        this.pageSize=10;
        this.filters={
            type:'all',
            search:'',
            startDate:null,
            endDate:null,
        };
    }upda
    getAllTransactions(){
        return this.applyFilters(this.transactions);
    }
    getTransactions(page=1,limit=this.pageSize){
        const filtered =this.applyFilters(this.transactions);
        const start=(page-1)*limit;
        const end=start+limit;
        return{
            transactions: filtered.slice(start,end),
            total:filtered.length,page,
            totalPages:Math.ceil(filtered.length/limit)
        };
    }
    getTransactionById(id){
        return this.transactions.find(t=> t.id===id);
    }
    addTransaction(transaction){
        const newTransaction={
            id:Date.now(),
            ...transaction,
            date:new Date().toISOString(),
            status:'pending'
        };
        this.transactions.unshift(newTransaction);
        return newTransaction;
    }
    updateTransaction(id,updates){
        const index = this.transactions.findIndex(t=>t.id===id);
        if(index!==-1){
            this.transactions[index]={...this.transactions[index], ...updates};
            return this.transactions[index];
        }
        return null;
    }
    deleteTransaction(id){
        this.transactions=this.transactions.filter(t=>t.id !==id);
    }
    applyFilters(transactions){
        let filtered=[...transactions];
        if(this.filters.type!=='all'){
            filtered=filtered.filter(t=>t.type===this.filters.type);
        }
        if(this.filters.search){
            const searchLower=this.filters.search.toLowerCase();
            filtered=filtered.filter(t=>t.description.toLowerCase().includes(searchLower)||t.category.toLowerCase().includes(searchLower));
        }
        if(this.filters.startDate){
            filtered=filtered.filter(t=>new Date(t.date)>=new Date(this.filters.startDate));
        }
        if(this.filters.endDate){
            filtered=filtered.filter(t=>new Date(t.date)<=new Date(this.filters.endDate));
        }
        return filtered;
    }
    setFilter(type,value){
        if(type in this.filters){
            this.filters[type]=value;
        }
    }
    getSummary(){
        const total = this.transactions.length;
        const totalIncome=this.transactions
        .filter(t=>t.type==='income' && t.status==='completed')
        .reduce((sum,t)=>sum+t.amount,0);
        const totalExpense=this.transactions
        .filter(t=>t.type==='expense' && t.status==='completed')
        .reduce((sum,t)=>sum+t.amount,0);
        const pending=this.transactions
        .filter(t=>t.status==='pending')
        .length;
        const recentTransactions=this.transactions
        .sort((a,b)=>new Date(b.date) -new Date(a.date))
        .slice(0,5);
        return{
            total,
            totalIncome,
            totalExpense,
            balance:totalIncome-totalExpense,
            pending,
            recentTransactions,
            averageTransaction:total > 0 ?(totalIncome+totalExpense)/total:0
        };
    }
    loadMoreTransactions(count=5){
        const newTransactions=generateMoreTransactions(count);
        this.transactions=[...this.transactions,...newTransactions];
        return newTransactions;
    }
    getMonthlyData(){
        const months={};
        const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        this.transactions.forEach(t=>{
            const date = new Date(t.date);
            const monthKey = monthNames[date.getMonth()]+''+date.getFullYear();
            if(!months[monthKey])months[monthKey]={income:0,expense:0,month:date.getMonth(),year:date.getFullYear()};
            if(t.type==='income' && t.status==='completed'){
                months[monthKey].income+=t.amount;
            }else if(t.type==='expense' && t.status === 'completed'){
                months[monthKey].expense+=t.amount;
            }
        });
        const sortedMonths = Object.keys(months).sort((a,b)=>{
            const[monthA,yearA]=a.split(' ');
            const[monthB,yearB]=b.split(' ');
            const dateA = new Date(parseInt(yearA),monthNames.indexOf(monthA));
            const dateB = new Date(parseInt(yearB),monthNames.indexOf(monthB));
            return dateA-dateB;
        });
        const result={};
        sortedMonths.forEach(month=>{
            result[month]=months[month];
        });
        return result;
    }
    getTopCategories(limit=5){
        const categories={};
        this.transactions
        .filter(t=>t.type==='expense' && t.status === 'completed')
        .forEach(t=>{
            if(!categories[t.category])categories[t.category]=0;
            categories[t.category]+=t.amount;
        });
        return Object.entries(categories)
        .sort((a,b)=>b[1]-a[1])
        .slice(0,limit)
        .map(([category,amount])=>({category,amount}));
    }
    getMonthlySavings(){
        const monthlyData=this.getMonthlyData();
        const savings={};
        Object.keys(monthlyData).forEach(month=>{
            savings[month]=monthlyData[month].income-monthlyData[month].expense;
        });
        return savings;
    }
}
