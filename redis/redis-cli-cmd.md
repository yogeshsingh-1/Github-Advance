# In redis default database is 16

databases 16

All db are stored in index wise

# how to select particular db

select 0 (Default DB)
select 1

# Get All DB

config get databases

# get the key using namespace

keys lic:\*

# How to see all modules
module list
