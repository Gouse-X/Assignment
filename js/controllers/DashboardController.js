import {TransactionService} from '../services/TransactionService.js';
import { Formatter } from '../utils/formatters.js';
import { mockUser } from '../data/MockData.js';
export class DashboardController{
    constructor(){
        this.transactionService=new TransactionService();
        this.currentPage=1;
        this.isLoading=false;
        this.transactions=[];
        this.chart=null;
        this.init();
    }
    init(){
        this.renderStats();
        this.renderTransactions();
        this.renderChart();
        this.setupEventListeners();
        this.setupFilterListeners();
        this.updateUserInfo();
    }
    renderStats(){
        const summary=this.transactionService.getSummary();
        const stats=[
            {
                title:'Total Balance',
                value:Formatter.formatCurrency(summary.balance,'INR'),
                icon:'fa-wallet',
                color:'bg-blue-600',
                subtitle:`${summary.balance.toLocaleString('en-IN')}`
            },
            {
                title:'Total Income',
                value:Formatter.formatCurrency(summary.totalIncome,'INR'),
                icon:'fa-arrow-down',
                color:'bg-green-600',
                subtitle:`${summary.totalIncome.toLocaleString('en-IN')}`
            },
            {
                title:'Total Expense',
                value:Formatter.formatCurrency(summary.totalExpense,'INR'),
                icon:'fa-arrow-up',
                color:'bg-red-600',
                subtitle:`${summary.totalExpense.toLocaleString('en-IN')}`
            },
            {
                title:'Pending Transactions',
                value:summary.pending,
                icon:'fa-clock',
                color:'bg-yellow-600',
                subtitle:`${summary.pending}`
            },
        ];
        const container = document.getElementById('statsContainer');
        if(!container) return;
        container.innerHTML=stats.map(stat=>
            `<div class="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transaction-shadow duration-300">
            <div class="flex items-center justify-between mb-4">
            <div class="w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center">
            <i class="fas ${stat.icon} text-white text-xl"></i>
            </div>
            <span class="text-xs text-gray-400">Last 30 days</span>
            </div>
            <p class="text-sm text-gray-500">${stat.title}</p>
            <p class="text-2xl font-bold text-gray-800 mt-1">${stat.value}</p>
            ${stat.subtitle? `<p class="text-xs text-gray-400 mt-1">${stat.subtitle}</p>`:''}
            </div> 
        `).join('');
    }
    renderTransactions(){
        const result=this.transactionService.getTransactions(this.currentPage);
        this.transactions= result.transactions;
        const tbody=document.getElementById('transactionTableBody');
        if(this.transactions.length===0){
            tbody.innerHTML=`
                <tr>
                    <td colspan="5" class="text-center py-8 text-gray-500">
                        <i class="fas fa-inbox text-4xl block mb-2"></i>
                        No Transaction found
                    </td>
                </tr>
            `;
            document.getElementById('transactionCount').textContent='showing 0 transactions';
            return;
        }
        tbody.innerHTML=this.transactions.map(t=>{
            const stats=Formatter.getStatusBadge(t.status);
            const typeIcon=Formatter.getTypeIcon(t.type);
            const categoryColor=Formatter.getCategoryColor(t.category);
            const amountPrefix=Formatter.getAmountPrefix(t.type);
            const amountColor=Formatter.getAmountColor(t.amount,t.type);
            return`
            <tr class="hover:bg-gray-50 transition-colors duration-200">
                <td class="px-4 py-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                            <i class="fas ${typeIcon}"></i>
                        </div>
                        <div>
                            <p class="font-medium text-gray-800">${t.description}</p>
                            <p class="text-xs text-gray-400">${t.category}</p>
                        </div>
                    </div>
                </td>
                <td class="px-4 py-4">
                    <span class="px-2 py-1 rounded-lg text-xs font-medium ${categoryColor}">${t.category}</span>
                </td>
                <td class="px-4 py-4 text-sm text-gray-600">${Formatter.formatDate(t.date)}</td>
                <td class="px-4 py-4 text-right font-semibold ${amountColor}">${amountPrefix} ${Formatter.formatCurrency(t.amount, 'INR')}</td>
                <td class="px-4 py-4 text-center">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}">
                        <span class="w-1.5 h-1.5 rounded-full ${status.dot}"></span>
                        ${t.status.charAt(0).toUpperCase()+t.status.slice(1)}
                    </span>
                </td>
            </tr>
            `;
        }).join('');
            document.getElementById('transactionCount').textContent=`showing ${this.transactions.length} of ${result.total}transactions`;
            document.getElementById('loadMoreBtn').style.display=result.total>this.transactions.length?'block':'none';
    }
    renderChart(){
        const ctx=document.getElementById('chartCanvas')?.getContext('2d');
        if(!ctx)return;
        const monthlyData=this.transactionService.getMonthlyData();
        const months=Object.keys(monthlyData);
        const incomeData=months.map(m=>monthlyData[m].income);
        const expenseData=months.map(m=>monthlyData[m].expense);
        
        const rect=ctx.canvas.parentElement.getBoundingClientRect();
        const dpr=window.devicePixelRatio||1;

        const width=rect.width*dpr;
        const height=rect.height*dpr;
        
        ctx.canvas.width=width;
        ctx.canvas.height=height;
        ctx.scale(dpr,dpr);
        
        const padding=40;
        const chartWidth=width/dpr-padding*2;
        const chartHeight=height/dpr-padding*2;
        const maxValue=Math.max(...incomeData,...expenseData,1000);
    
        ctx.clearRect(0,0,width/dpr,height/dpr);

        ctx.strokeStyle='#e5e7eb';
        ctx.lineWidth=1;
        ctx.setLineDash([4,4]);
        for(let i=0;i<5;i++){
            const y=padding+(chartHeight/5)*i;
            ctx.beginPath();
            ctx.moveTo(padding,y);
            ctx.lineTo(padding+chartWidth,y);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        if(months.length>0){
            const barWidth=Math.min(chartWidth/(months.length*2+1),45);
            const groupWidth=barWidth*2.2;
            const totalGroupsWidth=months.length*groupWidth;
            const startX=padding+(chartWidth-totalGroupsWidth)/2;
            months.forEach((month,i)=>{
                const x=startX+i*groupWidth;

                const incomeHeight=(incomeData[i]/maxValue)*chartHeight;
                if(incomeHeight>0){
                    const gradient1=ctx.createLinearGradient(0,padding+chartHeight-incomeHeight,0,padding+chartHeight);
                    gradient1.addColorStop(0,'#10b981');
                    gradient1.addColorStop(1,'#34d399');
                    ctx.fillStyle=gradient1;
                    ctx.beginPath();
                    this.roundRect(ctx,x,padding+chartHeight-incomeHeight,barWidth*0.9,incomeHeight,4);
                    ctx.fill();

                    ctx.fillStyle='#065f46';
                    ctx.font='8px sans-serif';
                    ctx.textAlign='center';
                    ctx.fillText('₹'+incomeData[i].toLocaleString('en-IN'),x+barWidth*0.4,padding+chartHeight-incomeHeight-8);
                }

                const expenseHeight=(expenseData[i]/maxValue) * chartHeight;
                if(expenseHeight>0){
                    const gradient2=ctx.createLinearGradient(0,padding+chartHeight - expenseHeight,0,padding+chartHeight);
                    gradient2.addColorStop(0,'#ef4444');
                    gradient2.addColorStop(1,'#f87171');
                    ctx.fillStyle=gradient2;
                    ctx.beginPath();
                    this.roundRect(ctx,x+barWidth*0.95,padding+chartHeight-expenseHeight,barWidth*0.9,expenseHeight,4);
                    ctx.fill();

                    ctx.fillStyle='#991b1b';
                    ctx.font='8px sans-serif';
                    ctx.textAlign='center';
                    ctx.fillText('₹'+expenseData[i].toLocaleString('en-IN'),x+barWidth*1.3,padding+chartHeight-expenseHeight-8);
                }

                ctx.fillStyle='#6b7280';
                ctx.font='8px sans-serif';
                ctx.textAlign='center';
                const monthShort=month.split(' ')[0];
                ctx.fillText(monthShort,x+barWidth*0.85,padding+chartHeight+18);
            });
        }else{
            ctx.fillStyle='#9ca3af';
            ctx.font='14px sans-serif';
            ctx.textAlign='center';
            ctx.fillText('No transaction data available',padding+chartWidth/2,padding+chartHeight/2);
        }
    }    
    roundRect(ctx,x,y,w,h,r){
        if(r>w/2)r=w/2;
        if(r>h/2)r=h/2;
        ctx.moveTo(x+r,y);
        ctx.lineTo(x+w-r,y);
        ctx.quadraticCurveTo(x+w,y,x+w,y+r);
        ctx.lineTo(x+w,y+h-r);
        ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        ctx.lineTo(x+r,y+h);
        ctx.quadraticCurveTo(x,y+h,x,y+h-r);
        ctx.lineTo(x,y+r);
        ctx.quadraticCurveTo(x,y,x+r,y);
    }
    setupEventListeners(){
        document.getElementById('loadMoreBtn').addEventListener('click',()=>{
            this.currentPage++;
            this.renderTransactions();
        });
        
        document.querySelectorAll('.quick-action-btn').forEach(btn=>{
            btn.addEventListener('click',(e)=>{
                const action=e.currentTarget.dataset.action;
                this.handleQuickAction(action);
            });
        });
        document.getElementById('menuToggle').addEventListener('click',()=>{
            document.getElementById('sidebar').classList.toggle('-translate-x-full');
        });
        document.getElementById('logoutBtn').addEventListener('click',()=>{
            this.handleLogout();
        });
        let resizeTimeout;
        window.addEventListener('resize',()=>{
            clearTimeout(resizeTimeout);
            resizeTimeout=setTimeout(()=>{
                this.renderChart();
            },250);
        });
    }
    setupFilterListeners(){
        document.getElementById('filterType').addEventListener('change',(e)=>{
            this.transactionService.setFilter('type',e.target.value);
            this.currentPage=1;
            this.renderTransactions();
        });
        let searchTimeout;
        document.getElementById('searchInput').addEventListener('input',(e)=>{
            clearTimeout(searchTimeout);
            searchTimeout=setTimeout(()=>{
                this.transactionService.setFilter('search',e.target.value);
                this.currentPage=1;
                this.renderTransactions();
            },300);
        });
    }
    updateUserInfo(){
        document.getElementById('userName').textContent=mockUser.name;
    }
    handleQuickAction(action){
        const messages={
            'send':'Initiate fund transfer to another account',
            'request':'Request money from a contact',
            'invoice':'Create a new invoice'
        };
        this.showToast(`📱 ${messages[action]||action}`,'info');
    }
    handleLogout(){
        if(confirm('Are you sure you want to logout?')){
            this.showToast('Logging out...','info');
            setTimeout(()=>{
                window.location.reload();
            },1000);
        }
    }
    showToast(message,type='success'){
        const toast=document.getElementById('toast');
        const toastMessage=document.getElementById('toastMessage');
        const toastIcon=document.getElementById('toastIcon');
        toastMessage.textContent=message;
        toastIcon.className=type==='success'?'fas fa-check-circle text-green-400':type==='error'?'fas fa-exclamation-circle text-red-400':'fas fa-info-circle text-blue-400';
        toast.classList.remove('translate-y-full','opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
        setTimeout(()=>{
            toast.classList.remove('translate-y-0','opacity-100');
            toast.classList.add('translate-y-full','opacity-0');
        },3000);
    }
    updateTransactions(newTransaction){
        this.transactionService.addTransaction(newTransaction);
        this.renderStats();
        this.renderTransactions();
        this.renderChart();
        this.showToast('Transaction added successfully!','success');
    }
}