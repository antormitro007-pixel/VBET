jQuery(document).ready(function($){
	"use script";
	var ajaxurl = ajaxobject.ajaxurl;
	$('.exitintentpopup_autoresponder').submit(function(e){
		e.preventDefault();
		$(this).parent().prev().prev('.exitintentpopup_loader').fadeIn();
		var field = $(this).serializeArray();
		var req = '';
		var msg = '';
		var bool = false;
		var data = {};
		for(var i = 0; i < field.length; i++){
			req = $(this).find("input[name="+field[i].name+"]").attr('data-req');
			msg = $(this).find("input[name="+field[i].name+"]").attr('data-error-msg');
			$(this).find("input[name="+field[i].name+"]").next('span').html('');
			switch(req){
				case 'name':
					if(field[i].value == ''){
						$(this).find("input[name="+field[i].name+"]").next('span').html(msg);
						bool = true;
					}
				break;
				case 'email':
					if(field[i].value == ''){
						$(this).find("input[name="+field[i].name+"]").next('span').html(msg);
						bool = true;
					}
					if(!isValidEmailAddress(field[i].value)){
						$(this).find("input[name="+field[i].name+"]").next('span').html(msg);
						bool = true;
					}
				break;
				case 'custom':
					if(field[i].value == ''){
						$(this).find("input[name="+field[i].name+"]").next('span').html(msg);
						bool = true;
					}
				break; 
			}
			data[field[i].name] = field[i].value;
		} 
		if(bool == false){
			var obj = $(this);
			data['listid'] = $(this).find('.vtautoresponder_listid').val();
			if($(this).find('.autoresponder').val() == 'Aweber'){
				data['action'] = 'exitintentpopup_awebersubmit';
				autoresponder(data, obj);
			}else if($(this).find('.autoresponder').val() == 'Mailchimp'){
				data['action'] = 'exitintentpopup_mailchimpsubmit';
				autoresponder(data, obj);
			}else if($(this).find('.autoresponder').val() == 'Getresponse'){
				data['action'] = 'exitintentpopup_getresponsesubmit';
				autoresponder(data, obj);
			}else if($(this).find('.autoresponder').val() == 'Constant_Contact'){
				data['action'] = 'exitintentpopup_constantcontactsubmit';
				autoresponder(data, obj);
			}else if($(this).find('.autoresponder').val() == 'iContact'){
				data['action'] = 'exitintentpopup_icontactsubmit';
				autoresponder(data, obj);
			}else if($(this).find('.autoresponder').val() == 'campaignmonitor'){
				data['action'] = 'exitintentpopup_campaignmonitorsubmit';
				autoresponder(data, obj); 
			}
			else if($(this).find('.autoresponder').val() == 'activecampaign'){
				data['action'] = 'exitintentpopup_activecampaignrsubmit';
				autoresponder(data, obj);
			} 
			else if($(this).find('.autoresponder').val() == 'hubspot'){
				data['action'] = 'exitintentpopup_hubspotsubmit';
				autoresponder(data, obj);
			}
			else if($(this).find('.autoresponder').val() == 'sendlane'){
				data['action'] = 'exitintentpopup_sendlanesubmit';
				autoresponder(data, obj); 
			}
			else if($(this).find('.autoresponder').val() == 'sendreach'){
				data['action'] = 'exitintentpopup_sendreachsubmit';
				autoresponder(data, obj);
			}
			else if($(this).find('.autoresponder').val() == 'sendinblue'){
				data['action'] = 'exitintentpopup_sendinbluesubmit';
				autoresponder(data, obj); 
			}
			else if($(this).find('.autoresponder').val() == 'benchmark'){
				data['action'] = 'exitintentpopup_benchmarksubmit';
				autoresponder(data, obj);  
			}     
		}else{  
			$(this).parent().prev().prev('.exitintentpopup_loader').fadeOut();
		}
	}); 
	
	function autoresponder(data, obj){
		//console.log(data);
		$.ajax({ 
			method: "POST",
			url: ajaxurl,
			data: data,
			success: function(result){
				//console.log(result);
				var result = jQuery.parseJSON(result);
				if(!result.error){
					obj.next('.autoresponderaddon_submit_msg').show();
					var videoid = obj.parent('.exitintentpopup_mainform').prev('.exitintentpopup_overlay').prev('.exitintentpopup_loader').prev('.exitintentpopup_videoiframe').attr('id');
					
					if(videoid != undefined){
						obj.parent('.exitintentpopup_mainform').hide();
						obj.parent('.exitintentpopup_mainform').prev('.exitintentpopup_overlay').hide();
						var div = document.getElementById(videoid);
						var iframe = div.getElementsByTagName("iframe")[0].contentWindow;
						iframe.postMessage('{"event":"command","func":"' + 'playVideo' + '","args":""}', '*');
					}
				}else{  
					obj.next('.autoresponderaddon_submit_msg').find('p').css({'background-color':'#870A0A'});
					obj.next('.autoresponderaddon_submit_msg').find('p').text(result.error);
					obj.next('.autoresponderaddon_submit_msg').show();
				}
				obj.parent().prev().prev('.exitintentpopup_loader').fadeOut();
			}
		});
	}
	
	$('body').on('submit', '#vtps_subscribe_form', function(e){
		e.preventDefault();
		var arr = {}, bool = false; $('.vtps_error').text('');
		$('.vtps_form_field').each(function( index, value ){
			var name = $(this).attr( 'name' );
			var val = $(this).val();
			if(val == ''){
				bool = true;
				return false;
			}
			arr[name] = val;
		});
		if(bool === true){
			$('.vtps_error').text('Email is required.');
			return false;
		}

		
		$('.vtps_form_pre_field').each(function( index, value ){
				var name = $(this).attr( 'name' );
				var val = $(this).val();
				if( val == '' && name == 'p_autoresponder' ){
					bool = true;
					return false;
				}
				arr[name] = val;
		});		

		if(bool === true){
			$('.vtps_error').text('Please contact your services provider or administrator.');
			return false;
		}
		
		if( !isValidEmailAddress( arr['email'] ) ) { $('.vtps_error').text('Email field isn\'t valid.'); return false; }
		$(".vt_loading_icon").show();
			
		 if(arr['p_autoresponder']=='Mailchimp'){
			arr['action'] = 'exitintentpopup_mailchimpsubmit';
		}else if(arr['p_autoresponder']=='Aweber'){
			arr['action'] = 'exitintentpopup_awebersubmit';
		}else if(arr['p_autoresponder']=='Getresponse'){
			arr['action'] = 'exitintentpopup_getresponsesubmit';
		}else if(arr['p_autoresponder']=='Constant_Contact'){
			arr['action'] = 'exitintentpopup_constantcontactsubmit';
		}else if(arr['p_autoresponder']=='iContact'){
			arr['action'] = 'exitintentpopup_icontactsubmit';
		}else if(arr['p_autoresponder']=='campaignmonitor'){
			arr['action'] = 'exitintentpopup_campaignmonitorsubmit';
		}else if(arr['p_autoresponder']=='activecampaign'){
			arr['action'] = 'exitintentpopup_activecampaignrsubmit';
		}else if(arr['p_autoresponder']=='hubspot'){
			arr['action'] = 'exitintentpopup_hubspotsubmit';
		}else if(arr['p_autoresponder']=='sendlane'){
			arr['action'] = 'exitintentpopup_sendlanesubmit';
		}else if(arr['p_autoresponder']=='sendreach'){
			arr['action'] = 'exitintentpopup_sendreachsubmit';
		}else if(arr['p_autoresponder']=='sendinblue'){
			arr['action'] = 'exitintentpopup_sendinbluesubmit';
		}else if(arr['p_autoresponder']=='benchmark'){ 
			arr['action'] = 'exitintentpopup_benchmarksubmit';
		} 
		var obj = $(this);   
		$.ajax({    
			type:"post",
			url:ajaxobject.ajaxurl,			
			data:arr,
			success:function(data){	
				//console.log(data);
				var result = jQuery.parseJSON(data);
				if(result.success){ 
					if(arr['p_success_action'] == 'url'){
						if(arr['p_url_new_tab'] == 'yes'){
							window.open(arr['p_redirect_url'], '_blank');
						}else{ 
							window.location.replace(arr['p_redirect_url']);
						}
					}else{  
						$('.vtps_success').text(arr['p_thankyou_message']);
					} 
					
					$.cookie('vt_popup_post_id', arr['p_post_id'], { expires: 60, path: '/' }); 
					setTimeout(function() {
						jQuery('body').removeClass('vt_popup_open');
					},1000);
				}else{ 
					$('.vtps_error').text( result.error );	
				}
				
				$(".vt_loading_icon").hide();
			},
		});	 

	});	 
	
	
	
	function isValidEmailAddress(emailAddress) {
		var pattern = new RegExp(/^(("[\w-+\s]+")|([\w-+]+(?:\.[\w-+]+)*)|("[\w-+\s]+")([\w-+]+(?:\.[\w-+]+)*))(@((?:[\w-+]+\.)*\w[\w-+]{0,66})\.([a-z]{2,6}(?:\.[a-z]{2})?)$)|(@\[?((25[0-5]\.|2[0-4][\d]\.|1[\d]{2}\.|[\d]{1,2}\.))((25[0-5]|2[0-4][\d]|1[\d]{2}|[\d]{1,2})\.){2}(25[0-5]|2[0-4][\d]|1[\d]{2}|[\d]{1,2})\]?$)/i);
		return pattern.test(emailAddress);
	}
	
	
});
jQuery(window).on('load', function($){
    
    var x = screen.width;
    
    var exitPop = 0;   
	if(x > 992){
     addEvent(document, 'mouseout', function(evt) {
    	if(exitPop==0 && exitPop!=1){
    		if (evt.toElement == null && evt.relatedTarget == null ) {
    			jQuery('body').addClass('vt_popup_open'); 
    			exitPop = 1;
    		}; 
    	}
       });
    }else{
     addEvent(document, 'touchmove', function(evt) {
    	if(exitPop==0 && exitPop!=1){
    		if (evt.toElement == null && evt.relatedTarget == null ) {
    			jQuery('body').addClass('vt_popup_open'); 
    			exitPop = 1;
    		}; 
    	}
       });   
        
    }
    

	
	
	
	
	
	
	jQuery('.vt_popup_close,.vt_lead_body_close').on('click',function(){
		jQuery('body').removeClass('vt_popup_open');
	})
}); 
function addEvent(obj, evt, fn) {
    if (obj.addEventListener) {
        obj.addEventListener(evt, fn, false);
    }
    else if (obj.attachEvent) {
        obj.attachEvent("on" + evt, fn);
    }
}