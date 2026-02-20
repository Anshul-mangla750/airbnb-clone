module.exports = (fn)=>{
    return (req,res,next)=>{
        fn(req,response,next).catch(next);
    };
};