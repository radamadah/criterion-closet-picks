#!/usr/local/bin/python3

with open('data/new_movies.csv', 'w') as write_csv:
	with open('data/movies.csv', 'r') as read_csv:
		i = 1
		for line in read_csv:
			write_csv.write('%s,%s\n' % (i, line.strip()))
			i += 1
