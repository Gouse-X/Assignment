import { DashboardController } from './controllers/DashboardController.js';

class App{
    constructor(){
        this.dashboard=null;
        this.init();
    }
    init(){
        if(document.readyState==='loading'){
            document.addEventListener('DOMContentLoaded',()=>this.initializeApp());
        }else{
            this.initializeApp();
        }
    }
    initializeApp(){
        console.log('🚀 NeoBank Dashboard - India Edition initialized');
        console.log('💰 All amounts displayed in Indian Rupees (₹)');
        
        try{
            this.dashboard=new DashboardController();
            console.log('✅ Dashboard loaded successfully');
        }catch(error){
            console.error('❌ Failed to initialize dashboard:', error);
            this.showErrorState();
        }
        
        this.setupErrorHandling();
    }
    setupErrorHandling(){
        window.addEventListener('error',(event)=>{
            console.error('Application error:',event.error);
            this.showToast('An unexpected error occurred','error');
        });
        window.addEventListener('unhandledrejection',(event)=>{
            console.error('Unhandled Promise Rejection:',event.reason);
            this.showToast('Something went wrong','error');
        });
    }
    showErrorState(){
        const container=document.getElementById('dashboardContent');
        if(container){
            container.innerHTML=`
                <div class="text-center py-12">
                    <i class="fas fa-exclamation-triangle text-6xl text-red-500 mb-4"></i>
                    <h2 class="text-2xl font-bold text-gray-800">Something went wrong</h2>
                    <p class="text-gray-600 mt-2">Please refresh the page or try again later.</p>
                    <button onclick="window.location.reload()"class="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                    Refresh Page
                    </button>
                </div>
            `;
        }
    }
    showToast(message,type='error'){
        const toast=document.getElementById('toast');
        const toastMessage=document.getElementById('toastMessage');
        const toastIcon=document.getElementById('toastIcon');

        if(toast && toastMessage && toastIcon){
            toastMessage.textContent=message;
            toastIcon.className=type==='error'?'fas fa-exclamation-circle text-red-400':'fas fa-check-circle text-green-400';
            toast.classList.remove('translate-y-full','opacity-0');
            toast.classList.add('translate-y-0','opacity-100');
            setTimeout(()=>{
                toast.classList.remove('translate-y-0','opacity-100');
                toast.classList.add('translate-y-full','opacity-0');
            },5000);
        }
    }
}

const app=new App();

window.__APP__=app;
export default App;