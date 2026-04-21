async function addNewReview(newReview) {
    try {
        const response = await fetch('http://localhost:3000/user_reviews', {
            method: 'POST', // كود نظيف بدون كلام زيادة
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(newReview)
        });

        if (response.ok) {
            alert("تم تسجيل الجهاز بنجاح!");
            console.log("تمت الإضافة بنجاح!");
        } else {
            alert("حدث خطأ أثناء التسجيل. تأكد من السيرفر.");
        }
    } catch (error) {
        console.error("خطأ في الاتصال:", error);
        alert("فشل التسجيل، تأكد أن السيرفر يعمل.");
    }
}