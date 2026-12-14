class TokenBucket{
    bucket = [];

    get volume(){
        return this.bucket.length;
    }

    get isFull(){
        if(this.bucket.length === 5){
            return true
        }else{
            return false
        }
    }

    get hasToken(){
        if(this.bucket.length!==0){
            return true;
        }else{
            return false;
        }
    }

    fillBucket(){
        if(!this.isFull){
            this.bucket.push(1);
        }else{
            throw new Error("Bucket is already full");
        }
    }

    removeToken(){
        if(this.hasToken){
            this.bucket.pop();
        }else{
            throw new Error("Bucket is already empty");
        }
    }
    
}

module.exports = TokenBucket;