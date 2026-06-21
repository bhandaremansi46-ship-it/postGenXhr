const postform = document.getElementById('postform')
const spinner = document.getElementById('spinner')
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const userIdcontrol = document.getElementById('userId')
const addpost = document.getElementById('addpost')
const updatepost = document.getElementById('updatepost')
const cardcontainer = document.getElementById('cardcontainer')
const cl = console.log

let postArr=[]
let POST_URL ='https://jsonplaceholder.typicode.com/posts'

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer : 3000
    })
}


function createpostcards(arr){

    let result = ''
    arr.forEach(ele =>{
        result +=`<div class="col-md-3 my-4" id =${ele.id}>
					<div class="card text-white bg-secondary mb-3 h-100" style="max-width: 18rem;">
						<div class="card-header" >
							<h2>${ele.title}</h2>
						</div>
						<div class="card-body">
							<p>${ele.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " id="editbtn" onclick='onedit(this)'>Edit</button>
							<button class="btn btn-danger btn-sm " id="deletebtn" onclick='onremove(this)' >Remove</button>

						</div>
					</div>
				</div>`
    })

    cardcontainer.innerHTML= result
  


    spinner.classList.add('d-none')
}

//MethodName ,API_URL , body = null(put , DELETE) , successcb , errorcb

function makeapicall(methodName , API_URL,body = null ,successcb , errorcb){
    spinner.classList.remove('d-none')
    body = body ? JSON.stringify(body) : null
    let xhr = new XMLHttpRequest()

    xhr.open(methodName , API_URL)

    xhr.send(body)

    xhr.onload = function(){
     if(xhr.status >= 200 && xhr.status <= 299){
       let res = xhr.response ? JSON.parse(xhr.response) : {}
        if(methodName === 'GET'){
            successcb(res)
        }else if(methodName == 'POST'){
            let obj ={ ...JSON.parse(body),id: res.id}
            successcb(obj)
        }else if(methodName == 'PATCH' || methodName == 'PUT'){
            successcb(JSON.parse(body))
        }
        else{
            successcb()
        }
        
     }else{
        errorcb(xhr)
     }
         spinner.classList.add('d-none')

    }

    xhr.onerror = function(){
        errorcb(xhr)
            spinner.classList.add('d-none')

    }
}

makeapicall('GET',POST_URL,null , createpostcards ,snackbar)

function onpostsubmit(eve){
    eve.preventDefault()
    let NEW_OBJ = {
        title:titlecontrol.value,
        userId : userIdcontrol.value,
        body : bodycontrol.value
    }
    makeapicall("POST",POST_URL,NEW_OBJ, createsinglecard, snackbar)


}
function createsinglecard(res){
    postArr.unshift(res)
    let col = document.createElement('div')
    col.className = 'col-md-3 mb-3'
    col.id = res.id;
    col.innerHTML = `
                      <div class="card text-white bg-secondary mb-3 h-100" style="max-width: 18rem;">
						<div class="card-header" >
							<h2>${res.title}</h2>
						</div>
						<div class="card-body">
							<p>${res.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " id="editbtn" onclick='onedit(this)'>Edit</button>
							<button class="btn btn-danger btn-sm " id="deletebtn" onclick='onremove(this)' >Remove</button>

						</div>
					</div>
    `
    cardcontainer.prepend(col)
    postform.reset()

}

function removeCallBack(){
    let REMOVE_ID = localStorage.getItem('REMOVE_ID');
    let card = document.getElementById(REMOVE_ID);

    if(card){
        card.remove();
    }

    snackbar(`Post With id ${REMOVE_ID} is deleted successfully`,'success');
}

function onremove(ele){
    let  REMOVE_ID = ele.closest('.col-md-3').id
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to recover this product!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, cancel!'
    }).then((result)=>{
        if(result.isConfirmed){
             localStorage.setItem('REMOVE_ID',REMOVE_ID)
    let REMOVE_URL = `${POST_URL}/${REMOVE_ID}`
      console.log("REMOVE URL:", REMOVE_URL);
    makeapicall("DELETE",REMOVE_URL,null, removeCallBack,snackbar)

        }
    })
   
}

function pachtDataInform(postOBJ){
    //It will Patch the data in form
    titlecontrol.value = postOBJ.title
    bodycontrol.value = postOBJ.body
    userIdcontrol.value = postOBJ.userId
    addpost.classList.add('d-none')
    updatepost.classList.remove('d-none')

}

function onedit(ele){
   let EDIT_ID = ele.closest('.col-md-3').id
    localStorage.setItem('EDIT_ID',EDIT_ID)

       let localPost = postArr.find(post => post.id == EDIT_ID);
       if(localPost){
        pachtDataInform(localPost);
        return;
    }

    let EDIT_URL = `${POST_URL}/${EDIT_ID}`
      console.log("EDIT URL:", EDIT_URL)
    makeapicall('GET',EDIT_URL,null,pachtDataInform, snackbar)
}

function updatepostcard(UPDATE_OBJ){
    //UPDATE CARD IN UI >> UPDATE_OBJ
    let card = document.getElementById(UPDATE_OBJ.id)
    let index = postArr.findIndex(
    post => post.id == UPDATE_OBJ.id
);

if(index !== -1){
    postArr[index] = UPDATE_OBJ;
}
    card.querySelector('.card-header h2').innerHTML = UPDATE_OBJ.title
    card.querySelector('.card-body p ').innerHTML = UPDATE_OBJ.body
    postform.reset()
    updatepost.classList.add('d-none')
    addpost.classList.remove('d-none')
    snackbar(`The Post with Id ${UPDATE_OBJ.id} is Updated successfully !!!`)
}

function onPostUpdate(){
    //UPDATE_ID
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${POST_URL}/${UPDATE_ID}`
    //UPDATED_OBJ
    let UPDATE_OBJ = {
        title : titlecontrol.value,
        userId : userIdcontrol.value,
        body : bodycontrol.value,
        id : UPDATE_ID
    }
    //API_URL
    makeapicall("PATCH",UPDATE_URL,UPDATE_OBJ,updatepostcard,snackbar)
    //UPDATE IN UI
}
postform.addEventListener('submit',onpostsubmit)
updatepost.addEventListener('click',onPostUpdate)