"""介面小圖示：從 Nikoichu 的 1-bit Pixel Icons（CC0，https://nikoichu.itch.io/pixel-icons）挑出遊戲要用的，排成 assets/free/icons.png 和 js/data-icon.js。這裡不畫任何東西，只挑圖和指定顏色。
用法：python -I tools/icon-pack.py <1-bit 圖示的 Sprites 資料夾> <遊戲資料夾>"""
import sys,os,site,json
sys.path.append(site.getusersitepackages())
from PIL import Image
R=sys.argv[1]+"/";G=sys.argv[2]+"/"
GR,BL,RD,GD,OR,PU,PK,GY,WD,WH,LB="#6fbf58","#5a9fe0","#e2604e","#f2c14a","#ee8f3c","#a884dc","#ee8fae","#c3c8d4","#c98f56","#fdf8ec","#9bd0ee"
SW,TC,TR,WE,MM,ME,FO,HA,RP,SP="Software_","Tools_Crafting_","Travel_","Weather_","Map_Markers_","Media_","Food_","Hats_","RPG_","Sports_"
M=dict(
 home=(MM+"Building_Home_House",GR),staff=(TR+"Person_Player_Characters_People_Two_Coop_Multiplayer",BL),proj=(SW+"Clipboard_Todo_Tasks_Done_Checkmark",GD),prod=(SW+"Package_Box_Crate_Archive_Closed_Sealed",WD),office=(MM+"Building_Tower",LB),lab=("Alchemy_Potion_Vial_Bottle_Medium_Triangle_Full",PU),money=(RP+"Coin_Gold_Currency_Money_GP_Dollar_Cent",GD),market=(SW+"Statistics_Stats_Graphs_Growth",BL),goal=(RP+"Stat_Accuracy_Ranged_Target",RD),
 sun=(WE+"Sunny_Warm_Hot_Summer_Season",GD),cal=(SW+"Calendar_Dates_Organizer_Month_1",RD),folder=(SW+"File_Folder_Directory_Explorer",GD),bulb=(SW+"Lighting_Bulb_Idea_Brainstorming_Electricity_Lit_On",GD),mail=(SW+"Email_Message_Unread_Closed",WH),brief=(TR+"Bag_Suitcase",WD),clock=(SW+"Clock_Time_Wait_1",WH),heart=(RP+"Stat_HP_Health_Heart",RD),up=("Arrows_Up_North",GR),crown=(HA+"Crown_King_Monarch_Ruler_Emperor",GD),
 land=(MM+"Sign_Text",WD),tree=(SW+"Share_Button_Social_Media_Send_Connection_1",GR),bank=(MM+"Building_Bank_Greek_Temple",GY),trophy=(SP+"Winner_Award_Cup_Achievement_Trophy",GD),news=(TC+"Newspaper",WH),flag=(MM+"Flagpole",RD),book=(TC+"Books_Manual_Documentation_Reading",BL),card=(SW+"Credit_Debit_Card_Payment_Cash_Money_Shopping",LB),star=("Travel_Rating_Stars_5",GD),wind=(WE+"Windy_Air_Element",LB),gear=(SW+"Options_Settings_Cogwheel_Gear_Mechanics",GY),
 pen=(TC+"Graphic_Design_Pencil",PK),code=(SW+"Terminal_Window_CMD_Command_Line_Development_Code_Programming",GR),mega=(ME+"Loudspeaker",OR),headset=(ME+"Headphones_Microphone",GR),desk=(SW+"Hardware_Monitor_Display_PC_Computer",BL),meeting=(TR+"Person_Player_Character_Three_People_Multiplayer",PU),coffee=(FO+"Coffee_Cafe_Tea",WD),sofa=(RP+"Debuff_Zzz_Sleep_Status",LB),server=(SW+"Storage_Drives_Discs_Disks_Server_1",GY),camera=(ME+"Camera_Photo_Shoot",GY),food=(FO+"Restaurant_Eating_Utensils_Plate_Fork_Knife",WH),phone=(SW+"Hardware_Mobile_Smartphone",LB),game=("Controller_Gamepad",PU),cart=(SW+"Shopping_Cart",BL),chat=(SW+"Speech_Bubble_Three_Dots_Dialogue",WH),cloud=(WE+"Cloudy_Overcast",LB),chip=(SW+"Hardware_CPU_Processor_Computing",GR),spark=(RP+"Magic_Sparkles_Enchantment",PU),lock=(TC+"Padlock_Locked",GD),plus=(SW+"Signs_Maths_Plus_Addition_Bonus_Add_New",WD),coin=(RP+"Coins_Gold_Currency_Money_GP",GD),check=(SW+"Signs_Checkmark_Checkbox_Ticked_Todo",GR),
 tool=(SW+"Options_Settings_Tools_Mechanics_Wrench",GY),moon=(WE+"Moon_Night_Crescent_Darkness_Mode_Twilight_Big",GD),drop=(WE+"Water_Droplet_Liquid_Rain_Element_Big",BL),gift=(RP+"Gift_Present",RD),map=(MM+"Travel_Map_Folded",GR),globe=(SW+"Planet_Geography_Localization_Global_Language_Translation_1",BL),search=(SW+"Magnifier_Zoom_Looking_Magnifying_Glass",LB),leaf=(WE+"Nature_Leaf_Autumn_Fall_Element",GR),scroll=(TC+"Writing_Parchment_Scroll_Document",WH),shield=(RP+"Item_Stat_Shield_Defense_Armor",BL),
 hammer=(TC+"Smithing_Hammer",OR),bell=(TR+"Bell_Hotel_Desk_Reception",GD),bed=(MM+"Bed_Rest_Hotel_Side",RD),clap=(ME+"Film_Movie_Video_Clapperboard_Open",GY),dish=(HA+"Chef_Cooking_Kitchen",WH),swords=(RP+"Crossed_Swords_Duel_PvP_Combat_Battle_War",GY),
 sprout=(TC+"Farming_Plant_Crop",GR),truck=(TR+"Veichle_Truck_2",OR),paw=(RP+"Stat_Pet_Paw_Animal_Handling_Tame_Beast_Mastery",WD),rocket=(TR+"Spaceship_Jet_Shooter",RD),key=(TC+"Key_Unlock_1",GD),note=(ME+"Musical_Note_Beam",PU),toybear=("Boardgames_Puzzle_Piece",PK),
 warn=(SW+"Warning_Sign_Triangle_Exclaimation_Mark_Error",GD),bolt=(SW+"Power_Electricity_Battery_Thunder_Lightning_Bolt_Zap",GD),law=(RP+"Judge_Gavel_Justice_Law_Courtroom",WD),question=(SW+"Speech_Bubble_Question_Mark_Quest_Return_Finished",WH),library=(TC+"Books_Library",WD),file=(SW+"File_Document_Page_Text_Word",WH),cup=(SP+"Winner_Award_Cup_Achievement_Trophy_1st_First_Place",GD),classroom=(HA+"Student_Graduate_School_University",BL),down=("Arrows_Down_South",OR),
 fdnote=(SW+"Shopping_Purchase_Receipt_Prices",WH),fdmenu=(FO+"Restaurant_Eating_Utensils_Fork_Knife",OR),fdstove=(FO+"Cooking_Pot_Cauldron",OR),fdstreet=(MM+"Buildings_Houses_Homes_Village_Town",RD),fdshop=(MM+"Building_Shop_Storefront",RD),fdnet=(SW+"Share_Button_Social_Media_Send_Connection_2",RD),
 fajar=(FO+"Canned_Preserved_Pickled",RD),fasprout=(TC+"Farming_Watering_Can",GR),fastall=(TC+"Basket_Foraging",WD),fabarn=(MM+"Building_Farmland_Barn",RD),faship=(TR+"Veichle_Truck_1",GR),facal=(SW+"Calendar_Dates_Organizer_Month_2",GR),
 ihbed=(MM+"Bed_Rest_Hotel",PU),ihbulb=(MM+"Building_Lamp_Post",GD),ihmap=(MM+"Location_Pin_Big",RD),ihdesk=(TR+"Bell_Notification_Ringing",GD),ihtub=("Cosmetics_Bathtub_Bubbles_Foam",LB),ihproj=("Cosmetics_Bath_Shower",LB),ihkid=("Misc_Toy_Rubber_Duckie",GD),ihmini=(FO+"Soda_Can_Fizzy_Drink",RD),ihrail=(TR+"Railroad_Train_Rails_Small",GY),ihlock=(TR+"Baggage_Suitcase_Luggage",OR),ihview=(MM+"Mountains_Hills_Cliffs_Terrain",GR),ihbook=(SW+"Notepad_Wordpad_Text_Editor",WH),ihinn=(MM+"Sign_Enterance_Tavern_Shop",WD),ihnet=(SW+"Planet_Geography_Localization_Global_Language_Translation_2",OR),ihshift=(SW+"Calendar_Dates_Organizer_Month_3",OR))
bad=[k+":"+f for k,(f,c) in M.items() if not os.path.exists(R+f+".png") and not os.path.exists(R+f+"_1.png")]
if bad:print("沒有這張圖：",bad)
K=[k for k,(f,c) in M.items() if os.path.exists(R+f+".png")];S=Image.new("RGBA",(16*16,16*((len(K)+15)//16)));D={}
for n,k in enumerate(K):
    f,c=M[k];i=Image.open(R+f+".png").convert("RGBA");S.paste(i,(n%16*16,n//16*16));h=""
    for y in range(16):
        v=0
        for x in range(16):r,g,b,a=i.getpixel((x,y));v=v*4+(0 if a<128 else 2 if r>128 else 1)
        h+="%08x"%v
    D[k]=[c,h]
S.save(G+"assets/free/icons.png",optimize=True)
open(G+"js/data-icon.js","w",encoding="utf8").write('"use strict";\n/* 介面小圖示：Nikoichu 的 1-bit Pixel Icons（CC0），由 tools/icon-pack.py 產生，原圖在 assets/free/icons.png。\n   名稱 → [顏色, 圖]。圖有 16 列，每列 8 個十六進位字，一格佔 2 位元：0 透明、1 外框、2 上色。 */\nvar ICN='+json.dumps(D,separators=(",",":"))+";\n")
print(len(K),"icons")
