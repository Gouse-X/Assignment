export class Formatter{
    static formatCurrency(amount,currency='INR'){
        if(currency === 'INR'){
            return this.formatIndianCurrency(amount);
        }
        return new Intl.NumberFormat('en-US',{
            style:'currency',
            currency:currency,
            minimumFractionDigits:2,
            maximumFractionDigits:2
        }).format(amount);
    }
    static formatIndianCurrency(amount){
        const absAmount = Math.abs(amount);
        const [integerPart,decimalPart]=absAmount.toFixed(2).split('.');
        const lastThree = integerPart.slice(-3);
        const otherDigits = integerPart.slice(0,-3);
        let formattedInteger = '';
        if(otherDigits !==''){
            formattedInteger=otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+lastThree;
        }else{
            formattedInteger=lastThree
        }
        const formattedAmount = '₹'+formattedInteger+(decimalPart?'.'+decimalPart:'');
        return amount<0?'-'+formattedAmount:formattedAmount;
    }
    static formatDate(date){
        const d=new Date(date);
        const now=new Date();
        const diff=now-d;
        if(diff<24*60*60*1000 && d.getDate() === now.getDate()){
            return`Today at ${d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}`;
        }
        if(diff<48*60*60*1000){
            return `Yesterday at ${d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}`;
        }
        return d.toLocaleTimeString('en-IN',{
            day:'2-digit',
            month:'short',
            year:'numeric',
            hour:'2-digit',
            minute:'2-digit'
        });
    }
    static formatShortDate(date){
        const d=new Date(date);
        return d.toLocaleDateString('en-IN',{
            day:'2-digit',
            month:'short',
            year:'numeric'
        });
    }
    static formatRelativeDate(date){
        const d=new Date(date);
        const now=new Date();
        const diff=Math.floor((now-d)/(1000*60*60*24));
        if(diff === 0) return 'Today';
        if(diff === 1) return 'Yesteray'
        if(diff < 7) return `${diff} days ago`;
        if(diff < 30) return `${Math.floor(diff/7)} weeks ago`;
        if(diff < 365) return `${Math.floor(diff/30)} months ago`;
        return `${Math.floor(diff/365)} years ago`;
    }
    static getStatusBadge(status){
        const statusMap={
            completed:{
                bg:'bg-green-100',
                text:'text-green-800',
                dot:'bg-green-500'
            },
            pending:{
                bg:'bg-yellow-100',
                text:'text-yellow-800',
                dot:'bg-yellow-500'                
            },
            failed:{
                bg:'bg-red-100',
                text:'text-red-800',
                dot:'bg-red-500'     
            }
        };
        return statusMap[status]||statusMap.completed;
    }
    static getTypeIcon(type){
        const iconMap={
            income:'fa-arrow-down text-green-500',
            expense:'fa-arrow-up text-red-500',
            transfer:'fa-exchange-alt text-blue-500'
        };
        return iconMap[type]||'fa-circle';
    }
    static getCategoryColor(category){
        const colors={
            'Salary': 'bg-blue-100 text-blue-600',
            'Shopping': 'bg-purple-100 text-purple-600',
            'Transfer': 'bg-indigo-100 text-indigo-600',
            'Freelance': 'bg-cyan-100 text-cyan-600',
            'Food': 'bg-orange-100 text-orange-600',
            'Utilities': 'bg-yellow-100 text-yellow-600',
            'Investment': 'bg-emerald-100 text-emerald-600',
            'Health': 'bg-rose-100 text-rose-600',
            'Bonus': 'bg-amber-100 text-amber-600',
            'Transport': 'bg-teal-100 text-teal-600',
            'Entertainment': 'bg-pink-100 text-pink-600',
            'Education': 'bg-violet-100 text-violet-600',
            'Rent': 'bg-gray-100 text-gray-600'
        };
        return colors[category]||'bg-gray-100 text-gray-600'; 
    }
    static formatAccountNumber(number){
        return number.replace(/(\d{4})/g,'$1').trim();
    }
    static maskEmail(email){
        const [username, domain]= email.split('@');
        if(username.length<=3)return email;
        return username.slice(0,3)+'***@'+domain;
    }
    static formatUPI(upiId){
        return upiId||'Not Set';
    }
    static formatPhoneNumber(phone){
        const cleaned =phone.replace(/\D/g,'');
        if(cleaned.length===10){
            return `${cleaned.slice(0,5)} ${cleaned.slice(5)}`;
        }
        if(cleaned.length===12 && cleaned.startswith('91')){
            return `+91 ${cleaned.slice(2,7)} ${cleaned.slice(7)}`;
        }
        return phone;
    }
    static getAmountColor(amount,type){
        if(type==='income')return 'text-green-600';
        if(type==='expense')return 'text-red-600';
        return'text-blue-600';
    }
    static getAmountPrefix(type){
        if(type==='income')return'+';
        if(type==='expense')return'-';
        return'';
    }
    static formatToWords(amount){
        const units = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
        const teens = ['Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
        const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
        function numberToWords(num){
            if(num===0)return'zero';
            let words='';
            const crore=Math.floor(num/10000000);
            const lakh=Math.floor(num%10000000)/100000; 
            const thousand=Math.floor(num%100000)/1000;
            const hundred=Math.floor(num%1000)/100;
            const remainder=num%100;
            if(crore>0){
                words += numberToWords(crore)+'Crore';
            }
            if(lakh>0){
                words +=numberToWords(lakh)+'Lakh';
            }
            if(thousand>0){
                words +=numberToWords(thousand)+'Thousand';
            }if(hundred>0){
                words +=numberToWords(hundred)+'Hundred';
            }
            if(remainder>0){
                if(remainder<10){
                    words+=units[remainder];
                }else if(remainder<20){
                    words+=teens[remainder-10];
                }else{
                    words+=tens[Math.floor(remainder/10)];
                    if(remainder % 10> 0){
                        words+=''+units[remainder%10];
                    }
                }
            }
            return words.trim();
        }
        return numberToWords(Math.floor(amount))+'Rupees';
    }
}
export const formatCurrency=(amount)=>{
    return Formatter.formatCurrency(amount,'INR');
};
export const formatDate=(date)=>{
    return Formatter.formatDate(date);
};
export const getStatusBadge=(status)=>{
    return Formatter.getStatusBadge(status);
};
export const getCategoryColor=(category)=>{
    return Formatter.getCategoryColor(category);
};